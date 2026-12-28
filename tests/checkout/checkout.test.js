import { assert, describe, test, waitFor } from '../runner.js';
import { createCheckout, Phase } from '../../src/checkout/checkout.js';
import { GatewayError } from '../../src/gateway/juntos-se-faz-client.js';

const tickets = [
  { id: 'a', name: 'Oficina', priceCents: 18000 },
  { id: 'b', name: 'Oficina + queima', priceCents: 26000 },
];
const buyer = { name: ' Maria Oliveira ', email: 'maria@example.com' };

/** Cliente falso: responde com sucesso, exceto no que o teste substituir. */
function fakeClient(overrides = {}) {
  return {
    createPixPayment: async () => ({ id: 'p1', status: 'pending', pixCode: 'PIX', simulated: true }),
    getPayment: async () => ({ id: 'p1', status: 'pending', pixCode: null }),
    cancelPayment: async () => ({ id: 'p1', status: 'cancelled', pixCode: null }),
    ...overrides,
  };
}

function setup(overrides) {
  return createCheckout({
    client: fakeClient(overrides),
    tickets,
    maxTickets: 4,
    pollIntervalMs: 5,
    initialQuantities: { a: 1 },
  });
}

describe('checkout/checkout · pedido', () => {
  test('recalcula o total quando a quantidade muda', () => {
    const checkout = setup();
    checkout.changeQuantity('b', 2);

    assert.equal(checkout.getState().order.totalCents, 70000);
  });

  test('avisa quando o limite de ingressos foi atingido', () => {
    const checkout = setup();
    assert.equal(checkout.canAddTicket(), true);

    checkout.changeQuantity('a', 9);

    assert.equal(checkout.getState().order.ticketCount, 4);
    assert.equal(checkout.canAddTicket(), false);
  });

  test('não cria pagamento sem ingressos', async () => {
    let calls = 0;
    const checkout = setup({ createPixPayment: async () => { calls += 1; } });
    checkout.changeQuantity('a', 0);

    await checkout.pay(buyer);

    assert.equal(calls, 0);
    assert.equal(checkout.getState().phase, Phase.EDITING);
  });
});

describe('checkout/checkout · pagamento', () => {
  test('envia o total do catálogo e os dados sem espaços nas pontas', async () => {
    let sent;
    const checkout = setup({
      createPixPayment: async (data) => {
        sent = data;
        return { id: 'p1', status: 'declined', pixCode: 'PIX' };
      },
    });

    await checkout.pay(buyer);

    assert.equal(sent.amountCents, 18000);
    assert.equal(sent.name, 'Maria Oliveira');
    assert.equal(sent.description, '1x Oficina');
  });

  test('clique duplo cria um pagamento só', async () => {
    let calls = 0;
    const checkout = setup({
      createPixPayment: async () => {
        calls += 1;
        return { id: 'p1', status: 'declined', pixCode: 'PIX' };
      },
    });

    await Promise.all([checkout.pay(buyer), checkout.pay(buyer)]);

    assert.equal(calls, 1);
  });

  test('a consulta leva o pagamento de pendente a aprovado e mantém o código Pix', async () => {
    let status = 'pending';
    const checkout = setup({ getPayment: async () => ({ id: 'p1', status, pixCode: null }) });

    await checkout.pay(buyer);
    assert.equal(checkout.getState().payment.status, 'pending');

    status = 'approved';
    await waitFor(() => checkout.getState().payment.status === 'approved');
    assert.equal(checkout.getState().payment.pixCode, 'PIX');
  });

  test('para de consultar depois de um status final', async () => {
    let calls = 0;
    const checkout = setup({
      getPayment: async () => {
        calls += 1;
        return { id: 'p1', status: 'expired', pixCode: null };
      },
    });

    await checkout.pay(buyer);
    await waitFor(() => checkout.getState().payment.status === 'expired');
    await new Promise((resolve) => setTimeout(resolve, 40));

    assert.equal(calls, 1);
  });

  test('falha na consulta avisa, e a consulta seguinte se recupera', async () => {
    let calls = 0;
    const seen = [];
    const checkout = setup({
      getPayment: async () => {
        calls += 1;
        if (calls === 1) throw new GatewayError('network');
        return { id: 'p1', status: 'approved', pixCode: null };
      },
    });
    checkout.subscribe((state) => seen.push(state.pollFailed));

    await checkout.pay(buyer);
    await waitFor(() => checkout.getState().payment.status === 'approved');

    assert.ok(seen.includes(true), 'deveria sinalizar a falha');
    assert.equal(checkout.getState().pollFailed, false);
  });
});

describe('checkout/checkout · erros e cancelamento', () => {
  test('erro na criação volta ao formulário e repete com a mesma referência', async () => {
    const references = [];
    const checkout = setup({
      createPixPayment: async ({ reference }) => {
        references.push(reference);
        throw new GatewayError('timeout');
      },
    });

    await checkout.pay(buyer);
    assert.equal(checkout.getState().phase, Phase.EDITING);
    assert.equal(checkout.getState().createError, 'timeout');

    await checkout.pay(buyer);
    assert.equal(references[0], references[1]);

    checkout.changeQuantity('a', 2);
    await checkout.pay(buyer);
    assert.ok(references[2] !== references[0], 'pedido alterado precisa de nova referência');
  });

  test('cancela um pagamento pendente', async () => {
    const checkout = setup();

    await checkout.pay(buyer);
    await checkout.cancel();

    assert.equal(checkout.getState().payment.status, 'cancelled');
  });

  test('consulta atrasada não desfaz o cancelamento', async () => {
    let answerPoll;
    const checkout = setup({
      getPayment: () => new Promise((resolve) => { answerPoll = resolve; }),
    });

    await checkout.pay(buyer);
    await waitFor(() => answerPoll);
    await checkout.cancel();
    answerPoll({ id: 'p1', status: 'pending', pixCode: null });
    await new Promise((resolve) => setTimeout(resolve, 10));

    assert.equal(checkout.getState().payment.status, 'cancelled');
  });

  test('se o cancelamento falha, avisa e continua acompanhando', async () => {
    let status = 'pending';
    const checkout = setup({
      getPayment: async () => ({ id: 'p1', status, pixCode: null }),
      cancelPayment: async () => {
        throw new GatewayError('unavailable');
      },
    });

    await checkout.pay(buyer);
    await checkout.cancel();
    assert.equal(checkout.getState().cancelFailed, true);

    status = 'approved';
    await waitFor(() => checkout.getState().payment.status === 'approved');
  });

  test('voltar ao formulário mantém os ingressos; recomeçar volta ao início', async () => {
    const checkout = setup();
    checkout.changeQuantity('b', 1);

    await checkout.pay(buyer);
    checkout.backToForm();
    assert.deepEqual(checkout.getState().quantities, { a: 1, b: 1 });

    checkout.reset();
    assert.deepEqual(checkout.getState().quantities, { a: 1 });
  });
});

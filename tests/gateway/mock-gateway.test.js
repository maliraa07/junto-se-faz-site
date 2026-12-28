import { assert, describe, test } from '../runner.js';
import { createJuntosSeFazClient } from '../../src/gateway/juntos-se-faz-client.js';
import { CreateScenario, createMockGateway } from '../../src/gateway/mock-gateway.js';

function createGateway() {
  return createMockGateway({ latencyMs: 0 });
}

function createPix(transport, body = {}) {
  return transport({
    method: 'POST',
    path: '/payments',
    body: { amount: 39.9, currency: 'BRL', method: 'pix', reference: 'teste-1', ...body },
  });
}

describe('gateway/mock-gateway · criação', () => {
  test('cria um pagamento pendente no formato do staging', async () => {
    const { transport } = createGateway();

    const { status, body } = await createPix(transport);

    assert.equal(status, 201);
    assert.ok(/^payments_[0-9a-f]{16}$/.test(body.id), `id inesperado: ${body.id}`);
    assert.equal(body.type, 'payments');
    assert.equal(body.status, 'pending');
    assert.equal(body.environment, 'staging');
    assert.equal(body.simulated, true);
    assert.equal(body.reference, 'teste-1');
    assert.equal(body.amount, 39.9);
  });

  test('o código Pix deixa claro que é simulado e não pode ser pago', async () => {
    const { transport } = createGateway();

    const { body } = await createPix(transport);

    assert.equal(body.pix_code, `SIMULATED_PIX_NOT_PAYABLE_${body.id}`);
  });

  test('cada pagamento recebe um id diferente', async () => {
    const { transport } = createGateway();

    const first = await createPix(transport);
    const second = await createPix(transport);

    assert.ok(first.body.id !== second.body.id);
  });

  test('responde 422 para valor zero, negativo ou que não é número', async () => {
    const { transport } = createGateway();

    for (const amount of [0, -5, '39.90', Number.NaN]) {
      const { status, body } = await createPix(transport, { amount });
      assert.equal(status, 422, `valor ${amount}`);
      assert.equal(body.error, 'invalid_amount');
    }
  });

  test('aceita o campo status na criação, como o staging', async () => {
    const { transport } = createGateway();

    const declined = await createPix(transport, { status: 'declined' });
    const unknown = await createPix(transport, { status: 'qualquer' });

    assert.equal(declined.body.status, 'declined');
    assert.equal(unknown.body.status, 'pending');
  });
});

describe('gateway/mock-gateway · cenários de simulação', () => {
  test('cenário "declined" recusa o pagamento na criação', async () => {
    const { transport, simulator } = createGateway();
    simulator.setCreateScenario(CreateScenario.DECLINED);

    const { status, body } = await createPix(transport);

    assert.equal(status, 201);
    assert.equal(body.status, 'declined');
  });

  test('cenário "unavailable" responde 503', async () => {
    const { transport, simulator } = createGateway();
    simulator.setCreateScenario(CreateScenario.UNAVAILABLE);

    const { status, body } = await createPix(transport);

    assert.equal(status, 503);
    assert.equal(body.error, 'sandbox_unavailable');
  });

  test('cenário "offline" falha como uma requisição sem conexão', async () => {
    const { transport, simulator } = createGateway();
    simulator.setCreateScenario(CreateScenario.OFFLINE);

    const error = await assert.rejects(createPix(transport));

    assert.ok(error instanceof TypeError);
  });

  test('recusa cenário desconhecido', () => {
    const { simulator } = createGateway();
    let thrown = null;

    try {
      simulator.setCreateScenario('approved');
    } catch (error) {
      thrown = error;
    }

    assert.ok(thrown, 'deveria lançar erro: não existe aprovação automática na criação');
  });
});

describe('gateway/mock-gateway · consulta e ações', () => {
  test('a consulta reflete as ações simuladas', async () => {
    const { transport, simulator } = createGateway();
    const { body: created } = await createPix(transport);
    const getStatus = async () =>
      (await transport({ method: 'GET', path: `/payments/${created.id}` })).body.status;

    assert.equal(await getStatus(), 'pending');

    await simulator.approve(created.id);
    assert.equal(await getStatus(), 'approved');

    await simulator.decline(created.id);
    assert.equal(await getStatus(), 'declined');

    await simulator.expire(created.id);
    assert.equal(await getStatus(), 'expired');
  });

  test('cancelar devolve o status "cancelled"', async () => {
    const { transport } = createGateway();
    const { body: created } = await createPix(transport);

    const { status, body } = await transport({
      method: 'POST',
      path: `/payments/${created.id}/cancel`,
      body: { reason: 'teste' },
    });

    assert.equal(status, 200);
    assert.equal(body.status, 'cancelled');
    assert.equal(body.reason, 'teste');
  });

  test('id desconhecido é devolvido como pendente, como no staging', async () => {
    const { transport } = createGateway();

    const { status, body } = await transport({ method: 'GET', path: '/payments/payments_demo' });

    assert.equal(status, 200);
    assert.equal(body.id, 'payments_demo');
    assert.equal(body.status, 'pending');
  });

  test('rota inexistente responde 404', async () => {
    const { transport } = createGateway();

    const unknownResource = await transport({ method: 'GET', path: '/clientes' });
    const unknownAction = await transport({ method: 'POST', path: '/payments/x/toString' });

    assert.equal(unknownResource.status, 404);
    assert.equal(unknownResource.body.error, 'endpoint_not_found');
    assert.equal(unknownAction.status, 404);
  });

  test('requisição cancelada é rejeitada com AbortError', async () => {
    const { transport } = createMockGateway({ latencyMs: 50 });
    const controller = new AbortController();

    const pending = createPix(transport).catch((error) => error);
    const aborted = transport({ method: 'GET', path: '/payments/x', signal: controller.signal });
    controller.abort();

    const error = await assert.rejects(aborted);
    assert.equal(error.name, 'AbortError');
    assert.equal((await pending).status, 201);
  });
});

describe('gateway · cliente + mock juntos', () => {
  test('cria, consulta e cancela um Pix de ponta a ponta', async () => {
    const { transport } = createGateway();
    const client = createJuntosSeFazClient({ transport });

    const created = await client.createPixPayment({
      amountCents: 18000,
      reference: 'pedido-1',
      description: '1x Oficina',
      name: 'Maria Oliveira',
      email: 'maria@example.com',
    });
    const fetched = await client.getPayment(created.id);
    const cancelled = await client.cancelPayment(created.id);

    assert.equal(created.status, 'pending');
    assert.ok(created.pixCode.startsWith('SIMULATED_PIX_NOT_PAYABLE_'));
    assert.equal(fetched.status, 'pending');
    assert.equal(cancelled.status, 'cancelled');
    assert.equal((await client.getPayment(created.id)).status, 'cancelled');
  });

  test('gateway lento demais vira "timeout" no cliente', async () => {
    const { transport } = createMockGateway({ latencyMs: 300 });
    const client = createJuntosSeFazClient({ transport, timeoutMs: 20 });

    const error = await assert.rejects(client.getPayment('payments_demo'));

    assert.equal(error.code, 'timeout');
  });

  test('o cliente não envia o CPF do comprador ao gateway', async () => {
    const received = [];
    const { transport } = createGateway();
    const client = createJuntosSeFazClient({
      transport: (request) => {
        received.push(request);
        return transport(request);
      },
    });

    await client.createPixPayment({
      amountCents: 18000,
      reference: 'pedido-1',
      description: '1x Oficina',
      name: 'Maria Oliveira',
      email: 'maria@example.com',
      cpf: '529.982.247-25',
    });

    assert.ok(!JSON.stringify(received).includes('529'), 'o CPF não deve ser enviado ao gateway');
  });
});

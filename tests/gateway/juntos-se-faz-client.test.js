import { assert, describe, test } from '../runner.js';
import { createJuntosSeFazClient, GatewayError } from '../../src/gateway/juntos-se-faz-client.js';

const pendingPayment = {
  id: 'payments_0123456789abcdef',
  type: 'payments',
  status: 'pending',
  environment: 'staging',
  simulated: true,
  created_at: '2026-01-01T12:00:00.000Z',
  pix_code: 'SIMULATED_PIX_NOT_PAYABLE_payments_0123456789abcdef',
};

const order = {
  amountCents: 3990,
  reference: 'pedido-1',
  description: '1x Oficina',
  name: 'Maria Oliveira',
  email: 'maria@example.com',
};

/** Transporte falso: guarda as requisições e devolve sempre a mesma resposta. */
function fakeTransport(response) {
  const requests = [];
  const transport = async (request) => {
    requests.push(request);
    return response;
  };
  return { transport, requests };
}

function clientThatReceives(response) {
  const { transport } = fakeTransport(response);
  return createJuntosSeFazClient({ transport });
}

describe('gateway/juntos-se-faz-client · requisições', () => {
  test('cria o Pix com POST /payments no formato da documentação', async () => {
    const { transport, requests } = fakeTransport({ status: 201, body: pendingPayment });
    const client = createJuntosSeFazClient({ transport });

    await client.createPixPayment(order);

    assert.equal(requests.length, 1);
    assert.equal(requests[0].method, 'POST');
    assert.equal(requests[0].path, '/payments');
    assert.deepEqual(requests[0].body, {
      amount: 39.9,
      currency: 'BRL',
      method: 'pix',
      reference: 'pedido-1',
      description: '1x Oficina',
      name: 'Maria Oliveira',
      email: 'maria@example.com',
    });
  });

  test('consulta o status com GET /payments/:id', async () => {
    const { transport, requests } = fakeTransport({ status: 200, body: pendingPayment });
    const client = createJuntosSeFazClient({ transport });

    await client.getPayment('payments_abc');

    assert.equal(requests[0].method, 'GET');
    assert.equal(requests[0].path, '/payments/payments_abc');
  });

  test('cancela com POST /payments/:id/cancel', async () => {
    const cancelled = { ...pendingPayment, status: 'cancelled' };
    const { transport, requests } = fakeTransport({ status: 200, body: cancelled });
    const client = createJuntosSeFazClient({ transport });

    const payment = await client.cancelPayment('payments_abc');

    assert.equal(requests[0].method, 'POST');
    assert.equal(requests[0].path, '/payments/payments_abc/cancel');
    assert.equal(payment.status, 'cancelled');
  });

  test('codifica o id para ele não alterar o caminho da requisição', async () => {
    const { transport, requests } = fakeTransport({ status: 200, body: pendingPayment });
    const client = createJuntosSeFazClient({ transport });

    await client.getPayment('abc/approve?x=1');

    assert.equal(requests[0].path, '/payments/abc%2Fapprove%3Fx%3D1');
  });
});

describe('gateway/juntos-se-faz-client · respostas', () => {
  test('converte a resposta para o formato interno', async () => {
    const payment = await clientThatReceives({ status: 201, body: pendingPayment }).createPixPayment(order);

    assert.deepEqual(payment, {
      id: 'payments_0123456789abcdef',
      status: 'pending',
      pixCode: 'SIMULATED_PIX_NOT_PAYABLE_payments_0123456789abcdef',
      simulated: true,
      environment: 'staging',
    });
  });

  test('status desconhecido é tratado como pendente', async () => {
    const body = { ...pendingPayment, status: 'confirmed' };
    const payment = await clientThatReceives({ status: 200, body }).getPayment('x');

    assert.equal(payment.status, 'pending');
  });

  test('recusa resposta sem id ou sem status', async () => {
    const error = await assert.rejects(clientThatReceives({ status: 200, body: {} }).getPayment('x'));

    assert.ok(error instanceof GatewayError);
    assert.equal(error.code, 'invalid_response');
  });

  test('recusa Pix criado sem o código copia e cola', async () => {
    const body = { ...pendingPayment, pix_code: undefined };
    const error = await assert.rejects(clientThatReceives({ status: 201, body }).createPixPayment(order));

    assert.equal(error.code, 'invalid_response');
  });
});

describe('gateway/juntos-se-faz-client · erros', () => {
  const cases = [
    { status: 401, body: { error: 'invalid_token' }, code: 'unauthorized' },
    { status: 422, body: { error: 'invalid_amount' }, code: 'invalid_amount' },
    { status: 429, body: {}, code: 'rate_limited' },
    { status: 500, body: { error: 'request_error' }, code: 'unavailable' },
    { status: 503, body: { error: 'sandbox_unavailable' }, code: 'unavailable' },
    { status: 404, body: { error: 'endpoint_not_found' }, code: 'unexpected' },
    { status: 400, body: { error: 'request_error' }, code: 'unexpected' },
  ];

  for (const { status, body, code } of cases) {
    test(`HTTP ${status} vira o erro "${code}"`, async () => {
      const error = await assert.rejects(clientThatReceives({ status, body }).createPixPayment(order));

      assert.ok(error instanceof GatewayError);
      assert.equal(error.code, code);
      assert.equal(error.status, status);
    });
  }

  test('falha de rede vira o erro "network"', async () => {
    const client = createJuntosSeFazClient({
      transport: async () => {
        throw new TypeError('Failed to fetch');
      },
    });

    const error = await assert.rejects(client.createPixPayment(order));

    assert.equal(error.code, 'network');
  });

  test('sem resposta no tempo limite vira "timeout" e cancela a requisição', async () => {
    let receivedSignal;
    const client = createJuntosSeFazClient({
      timeoutMs: 20,
      transport: ({ signal }) => {
        receivedSignal = signal;
        return new Promise(() => {}); // nunca responde
      },
    });

    const error = await assert.rejects(client.createPixPayment(order));

    assert.equal(error.code, 'timeout');
    assert.equal(receivedSignal.aborted, true);
  });
});

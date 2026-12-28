/**
 * GATEWAY SIMULADO (MOCK) — roda inteiro no navegador, em memória.
 *
 * Reproduz as respostas documentadas do staging da Juntos Se Faz para os
 * endpoints de pagamento, sem fazer nenhuma chamada de rede:
 *
 *   POST /payments              -> 201 (ou 422 invalid_amount)
 *   GET  /payments/:id          -> 200
 *   POST /payments/:id/approve  -> 200 (também decline, cancel e expire)
 *
 * Nenhum pagamento real é criado, aprovado ou cobrado aqui.
 *
 * Diferença intencional em relação ao staging real: o staging não guarda estado
 * (o GET sempre devolve "pending"). Este mock guarda o status em memória para
 * que a consulta periódica da interface enxergue as ações simuladas.
 */

/** O que o mock responde na criação do próximo pagamento. */
export const CreateScenario = Object.freeze({
  PENDING: 'pending',
  DECLINED: 'declined',
  FAILED: 'failed',
  UNAVAILABLE: 'unavailable',
  OFFLINE: 'offline',
});

const CREATE_STATUSES = ['pending', 'approved', 'declined', 'failed'];

const ACTION_RESULTS = Object.freeze({
  approve: 'approved',
  decline: 'declined',
  cancel: 'cancelled',
  expire: 'expired',
});

function abortError() {
  return new DOMException('A requisição foi cancelada.', 'AbortError');
}

/** Simula o tempo de rede e respeita o cancelamento da requisição. */
function delay(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());
      return;
    }

    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(abortError());
      },
      { once: true },
    );
  });
}

function createPaymentId() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `payments_${hex}`;
}

function isValidAmount(amount) {
  return typeof amount === 'number' && Number.isFinite(amount) && amount > 0;
}

export function createMockGateway({ latencyMs = 800 } = {}) {
  /** id do pagamento -> status atual */
  const statuses = new Map();
  let createScenario = CreateScenario.PENDING;

  function paymentBody(id, status, extra = {}) {
    return {
      ...extra,
      id,
      type: 'payments',
      status,
      environment: 'staging',
      simulated: true,
      created_at: new Date().toISOString(),
    };
  }

  function createPayment(body) {
    if (createScenario === CreateScenario.OFFLINE) {
      // Mesmo erro que o fetch lança quando não há conexão.
      throw new TypeError('Failed to fetch');
    }
    if (createScenario === CreateScenario.UNAVAILABLE) {
      return { status: 503, body: { error: 'sandbox_unavailable' } };
    }
    if (body.amount !== undefined && !isValidAmount(body.amount)) {
      return { status: 422, body: { error: 'invalid_amount' } };
    }

    let status = CREATE_STATUSES.includes(body.status) ? body.status : 'pending';
    if (createScenario === CreateScenario.DECLINED || createScenario === CreateScenario.FAILED) {
      status = createScenario;
    }

    const id = createPaymentId();
    statuses.set(id, status);

    const response = paymentBody(id, status, body);
    if (body.method === 'pix') {
      response.pix_code = `SIMULATED_PIX_NOT_PAYABLE_${id}`;
    }
    return { status: 201, body: response };
  }

  async function transport({ method, path, body = {}, signal }) {
    await delay(latencyMs, signal);

    const [resource, id, action] = path.split('?')[0].split('/').filter(Boolean);

    if (resource === 'payments') {
      if (method === 'POST' && !id) {
        return createPayment(body);
      }
      if (method === 'GET' && id && !action) {
        return { status: 200, body: paymentBody(id, statuses.get(id) ?? 'pending') };
      }
      if (method === 'POST' && id && Object.hasOwn(ACTION_RESULTS, action)) {
        const status = ACTION_RESULTS[action];
        statuses.set(id, status);
        return { status: 200, body: paymentBody(id, status, body) };
      }
    }

    return { status: 404, body: { error: 'endpoint_not_found' } };
  }

  function runAction(id, action) {
    return transport({
      method: 'POST',
      path: `/payments/${id}/${action}`,
      body: { reason: 'simulação' },
    });
  }

  /**
   * Controles de simulação, usados pelo painel de demonstração.
   * Fazem o papel do banco do pagador, que no mundo real age fora do navegador.
   */
  const simulator = {
    setCreateScenario(scenario) {
      if (!Object.values(CreateScenario).includes(scenario)) {
        throw new Error(`Cenário de simulação desconhecido: ${scenario}`);
      }
      createScenario = scenario;
    },
    getCreateScenario: () => createScenario,
    approve: (id) => runAction(id, 'approve'),
    decline: (id) => runAction(id, 'decline'),
    expire: (id) => runAction(id, 'expire'),
  };

  return { transport, simulator };
}

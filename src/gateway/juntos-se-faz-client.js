import { centsToAmount } from '../domain/money.js';
import { normalizeStatus } from '../domain/payment-status.js';

/**
 * Cliente da API de pagamentos da Juntos Se Faz (ambiente staging).
 * Contrato: https://www.juntosefaz.com.br/gateway/docs
 *
 * O cliente monta as requisições e interpreta as respostas conforme a documentação.
 * Quem entrega a requisição é o "transporte", recebido por parâmetro:
 *
 *   transport({ method, path, body, signal }) -> Promise<{ status, body }>
 *
 * Nesta aplicação o transporte é o gateway simulado (mock-gateway.js), porque a API
 * real exige um token secreto e não aceita chamadas de navegador (sem CORS).
 * Por isso este cliente não conhece nem envia nenhum token: num cenário real, o
 * transporte chamaria um back-end, e o back-end é que guardaria o token.
 */

export const GatewayErrorCode = Object.freeze({
  TIMEOUT: 'timeout',
  NETWORK: 'network',
  UNAVAILABLE: 'unavailable',
  RATE_LIMITED: 'rate_limited',
  INVALID_AMOUNT: 'invalid_amount',
  UNAUTHORIZED: 'unauthorized',
  INVALID_RESPONSE: 'invalid_response',
  UNEXPECTED: 'unexpected',
});

export class GatewayError extends Error {
  constructor(code, { status = null, cause } = {}) {
    super(`Falha na comunicação com o gateway (${code}).`, { cause });
    this.name = 'GatewayError';
    this.code = code;
    this.status = status;
  }
}

/** Traduz uma resposta HTTP de erro para um código que a interface entende. */
function errorFromResponse({ status, body }) {
  if (status === 401) return new GatewayError(GatewayErrorCode.UNAUTHORIZED, { status });
  if (status === 422 && body?.error === 'invalid_amount') {
    return new GatewayError(GatewayErrorCode.INVALID_AMOUNT, { status });
  }
  if (status === 429) return new GatewayError(GatewayErrorCode.RATE_LIMITED, { status });
  if (status >= 500) return new GatewayError(GatewayErrorCode.UNAVAILABLE, { status });
  return new GatewayError(GatewayErrorCode.UNEXPECTED, { status });
}

/** Converte o JSON do gateway para o formato usado dentro da aplicação. */
function toPayment(body) {
  if (!body || typeof body.id !== 'string' || typeof body.status !== 'string') {
    throw new GatewayError(GatewayErrorCode.INVALID_RESPONSE);
  }

  return {
    id: body.id,
    status: normalizeStatus(body.status),
    pixCode: typeof body.pix_code === 'string' ? body.pix_code : null,
    simulated: body.simulated === true,
    environment: typeof body.environment === 'string' ? body.environment : null,
  };
}

export function createJuntosSeFazClient({ transport, timeoutMs = 8000 }) {
  async function request(method, path, body) {
    const abortController = new AbortController();
    let timer;

    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => {
        reject(new GatewayError(GatewayErrorCode.TIMEOUT));
        abortController.abort();
      }, timeoutMs);
    });

    let response;
    try {
      response = await Promise.race([
        transport({ method, path, body, signal: abortController.signal }),
        timeout,
      ]);
    } catch (error) {
      if (error instanceof GatewayError) throw error;
      // Se o tempo esgotou, o transporte falha por ter sido cancelado: é um timeout.
      if (abortController.signal.aborted) throw new GatewayError(GatewayErrorCode.TIMEOUT);
      throw new GatewayError(GatewayErrorCode.NETWORK, { cause: error });
    } finally {
      clearTimeout(timer);
    }

    if (response.status >= 200 && response.status < 300) return response.body;
    throw errorFromResponse(response);
  }

  return {
    /** POST /payments — cria uma cobrança Pix. */
    async createPixPayment({ amountCents, reference, description, name, email }) {
      const body = await request('POST', '/payments', {
        amount: centsToAmount(amountCents),
        currency: 'BRL',
        method: 'pix',
        reference,
        description,
        name,
        email,
      });

      const payment = toPayment(body);
      if (!payment.pixCode) throw new GatewayError(GatewayErrorCode.INVALID_RESPONSE);
      return payment;
    },

    /** GET /payments/:id — consulta o status atual. */
    async getPayment(id) {
      return toPayment(await request('GET', `/payments/${encodeURIComponent(id)}`));
    },

    /** POST /payments/:id/cancel — cancela um pagamento pendente. */
    async cancelPayment(id) {
      const body = await request('POST', `/payments/${encodeURIComponent(id)}/cancel`, {
        reason: 'cancelado pelo comprador',
      });
      return toPayment(body);
    },
  };
}

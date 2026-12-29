import { config } from "../config.js";

/**
 * Mock local da Juntos Se Faz.
 *
 * A API oficial exige Bearer token privado, não oferece SDK de navegador
 * nem checkout hospedado, e o staging bloqueia chamadas de outra origem.
 * Este módulo reproduz o formato documentado das respostas, sem chamar
 * a API real e sem devolver status de aprovação.
 */

// Espera um pouco para a interface mostrar o estado de carregamento.
function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

// Gera um id fictício, parecido com o de um pagamento.
function createId() {
  const hex = crypto.getRandomValues(new Uint8Array(8));
  return `payments_mock_${Array.from(hex, (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

// Monta a resposta no formato parecido com a documentação, sempre marcada como mock.
function buildPayment(payload, status) {
  const id = payload.id ?? createId();
  return {
    id,
    type: "payments",
    amount: payload.amount,
    currency: "BRL",
    method: "pix",
    reference: payload.reference,
    name: payload.name,
    email: payload.email,
    description: payload.description,
    status,
    environment: "mock",
    simulated: true,
    mock: true,
    approvalSimulated: false, // o mock nunca aprova um pagamento
    created_at: payload.created_at ?? new Date().toISOString(),
    pix_code: `MOCK_PIX_NOT_PAYABLE_${id}`,
    notice:
      "Resposta gerada pelo mock local. Não é um retorno da API Juntos Se Faz e não confirma pagamento.",
  };
}

// Recusa valor zerado ou inválido, no mesmo espírito de um 422 da API.
function assertAmount(amount) {
  if (!Number.isFinite(amount) || amount <= 0) {
    const error = new Error("invalid_amount");
    error.code = "invalid_amount";
    error.status = 422;
    throw error;
  }
}

// Cria um pagamento pendente. Não chama a API real.
export async function createPayment(payload) {
  await wait(config.mockDelayMs);
  assertAmount(payload.amount);
  return buildPayment(payload, "pending");
}

// Cancela o pagamento de demonstração.
export async function cancelPayment(payment) {
  await wait(config.mockDelayMs);
  return buildPayment(payment, "cancelled");
}

// Troca o status só para exercitar a interface. Aprovação é recusada de propósito.
export async function applyDemoStatus(payment, status) {
  await wait(400);
  const allowed = ["declined", "failed", "cancelled", "pending"];
  if (status === "approved") {
    const error = new Error("approval_not_simulated");
    error.code = "approval_not_simulated";
    throw error;
  }
  if (!allowed.includes(status)) {
    const error = new Error("invalid_status");
    error.code = "invalid_status";
    throw error;
  }
  return buildPayment(payment, status);
}

// Texto usado nos testes e na documentação do motivo do mock.
export function getGatewayLimitations() {
  return {
    mode: "mock",
    reason:
      "A Juntos Se Faz documenta apenas API REST com token Bearer privado. Não há SDK JavaScript, chave publicável nem checkout hospedado para o navegador.",
  };
}

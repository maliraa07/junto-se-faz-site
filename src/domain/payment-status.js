/**
 * Status de pagamento que a interface trata.
 * Os valores são os mesmos devolvidos pela API da Juntos Se Faz.
 */
export const PaymentStatus = Object.freeze({
  PENDING: 'pending',
  APPROVED: 'approved',
  DECLINED: 'declined',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired',
});

const KNOWN_STATUSES = new Set(Object.values(PaymentStatus));

/**
 * Converte o status recebido do gateway para um status conhecido.
 * Qualquer valor desconhecido vira "pending": a interface continua aguardando
 * e nunca exibe sucesso para uma resposta que ela não entende.
 */
export function normalizeStatus(rawStatus) {
  return KNOWN_STATUSES.has(rawStatus) ? rawStatus : PaymentStatus.PENDING;
}

/** Um status final não muda mais; a consulta periódica pode parar. */
export function isFinalStatus(status) {
  return status !== PaymentStatus.PENDING;
}

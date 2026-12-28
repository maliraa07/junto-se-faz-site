/**
 * Regras do pedido: quantidades, limites e totais.
 * Funções puras, sem acesso ao DOM, para serem fáceis de testar.
 */

/** Soma a quantidade de ingressos de todos os tipos. */
export function countTickets(quantities) {
  return Object.values(quantities).reduce((sum, quantity) => sum + quantity, 0);
}

/**
 * Devolve novas quantidades com o ingresso atualizado, respeitando
 * o mínimo de zero e o limite total de ingressos por compra.
 */
export function setQuantity(quantities, ticketId, quantity, maxTotal) {
  const current = quantities[ticketId] ?? 0;
  const others = countTickets(quantities) - current;
  const wanted = Number.isFinite(quantity) ? Math.trunc(quantity) : 0;
  const allowed = Math.max(0, Math.min(wanted, maxTotal - others));
  return { ...quantities, [ticketId]: allowed };
}

/**
 * Monta o pedido a partir do catálogo e das quantidades escolhidas.
 * O preço sempre vem do catálogo, nunca de um valor digitado na tela.
 */
export function buildOrder(tickets, quantities) {
  const items = [];

  for (const ticket of tickets) {
    const quantity = quantities[ticket.id] ?? 0;
    if (quantity > 0) {
      items.push({
        ticketId: ticket.id,
        name: ticket.name,
        unitPriceCents: ticket.priceCents,
        quantity,
        subtotalCents: ticket.priceCents * quantity,
      });
    }
  }

  return {
    items,
    totalCents: items.reduce((sum, item) => sum + item.subtotalCents, 0),
    ticketCount: items.reduce((sum, item) => sum + item.quantity, 0),
  };
}

/** Resumo em texto do pedido. Ex.: "2x Oficina, 1x Oficina + queima". */
export function describeOrder(order) {
  return order.items.map((item) => `${item.quantity}x ${item.name}`).join(', ');
}

/** Gera uma referência única para relacionar o pedido ao pagamento. */
export function createOrderReference() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `pedido-${hex}`;
}

// Pedido temporário da sessão. Não vai para servidor nem banco.
const ORDER_KEY = "nexo.order";

// Guarda o pedido depois que o mock inicia o pagamento.
export function saveOrder(order) {
  sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
}

// Lê o pedido para a tela de pagamento. Se o JSON estiver inválido, devolve null.
export function loadOrder() {
  const raw = sessionStorage.getItem(ORDER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// Remove o pedido da sessão.
export function clearOrder() {
  sessionStorage.removeItem(ORDER_KEY);
}

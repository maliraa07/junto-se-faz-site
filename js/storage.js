const ORDER_KEY = "nexo.order";

export function saveOrder(order) {
  sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
}

export function loadOrder() {
  const raw = sessionStorage.getItem(ORDER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearOrder() {
  sessionStorage.removeItem(ORDER_KEY);
}

import { getProductById } from "./products.js?v=frete";

const CART_KEY = "nexo.cart";

export function loadCart() {
  try {
    const raw = sessionStorage.getItem(CART_KEY);
    const items = raw ? JSON.parse(raw) : [];
    return Array.isArray(items) ? items.filter((item) => getProductById(item.id)) : [];
  } catch {
    return [];
  }
}

export function saveCart(items) {
  sessionStorage.setItem(CART_KEY, JSON.stringify(items));
  document.dispatchEvent(new Event("nexo:cart"));
}

export function cartCount() {
  return loadCart().reduce((total, item) => total + item.qty, 0);
}

export function cartLines() {
  return loadCart()
    .map((item) => {
      const product = getProductById(item.id);
      if (!product) return null;
      return { ...item, product, lineTotal: product.price * item.qty };
    })
    .filter(Boolean);
}

export function cartTotal() {
  return cartLines().reduce((total, line) => total + line.lineTotal, 0);
}

export function addToCart(id, qty = 1) {
  const product = getProductById(id);
  if (!product) return loadCart();

  const items = loadCart();
  const current = items.find((item) => item.id === id);
  const nextQty = Math.min(5, (current?.qty ?? 0) + qty);

  if (current) current.qty = nextQty;
  else items.push({ id, qty: nextQty });

  saveCart(items);
  return items;
}

export function setCartQty(id, qty) {
  const next = loadCart()
    .map((item) => (item.id === id ? { ...item, qty } : item))
    .filter((item) => item.qty > 0 && item.qty <= 5);
  saveCart(next);
  return next;
}

export function clearCart() {
  saveCart([]);
}

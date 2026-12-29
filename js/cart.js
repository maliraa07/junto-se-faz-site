import { getProductById } from "./products.js?v=frete";

// Chave da sacola no sessionStorage. Some quando a aba é fechada.
const CART_KEY = "nexo.cart";

// Lê a sacola e descarta itens que não existem mais no catálogo.
export function loadCart() {
  try {
    const raw = sessionStorage.getItem(CART_KEY);
    const items = raw ? JSON.parse(raw) : [];
    return Array.isArray(items) ? items.filter((item) => getProductById(item.id)) : [];
  } catch {
    return [];
  }
}

// Salva a sacola e avisa o restante da página para atualizar o contador.
export function saveCart(items) {
  sessionStorage.setItem(CART_KEY, JSON.stringify(items));
  document.dispatchEvent(new Event("nexo:cart"));
}

// Soma as quantidades para mostrar no ícone da sacola.
export function cartCount() {
  return loadCart().reduce((total, item) => total + item.qty, 0);
}

// Junta cada item da sacola com os dados do produto e o subtotal.
export function cartLines() {
  return loadCart()
    .map((item) => {
      const product = getProductById(item.id);
      if (!product) return null;
      return { ...item, product, lineTotal: product.price * item.qty };
    })
    .filter(Boolean);
}

// Soma o valor de todos os itens da sacola.
export function cartTotal() {
  return cartLines().reduce((total, line) => total + line.lineTotal, 0);
}

// Adiciona um produto. A quantidade máxima por item é 5.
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

// Altera a quantidade. Se ficar 0 ou passar de 5, o item sai da sacola.
export function setCartQty(id, qty) {
  const next = loadCart()
    .map((item) => (item.id === id ? { ...item, qty } : item))
    .filter((item) => item.qty > 0 && item.qty <= 5);
  saveCart(next);
  return next;
}

// Esvazia a sacola depois que o pedido de demonstração é criado.
export function clearCart() {
  saveCart([]);
}

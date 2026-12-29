import { getProductById, formatCurrency, installmentLabel } from "./products.js?v=frete";
import { productArt } from "./art.js?v=icons";
import { icon } from "./icons.js?v=frete";
import { addToCart } from "./cart.js";
import { qs } from "./ui.js?v=frete";

// Página de detalhe. O id vem da URL, por exemplo produto.html?id=teclado-k75.
const params = new URLSearchParams(window.location.search);
const product = getProductById(params.get("id"));
const detail = qs("#product-detail");
const missing = qs("#product-missing");
const quantityInput = qs("#quantity");
const buyLink = qs("#buy-link");

// Atualiza o link de compra quando a quantidade muda.
function updateBuyLink() {
  const quantity = Number(quantityInput.value) || 1;
  buyLink.href = `checkout.html?id=${product.id}&q=${quantity}`;
}

if (!product) {
  // Id inválido: mostra o aviso e esconde o detalhe.
  missing.classList.remove("hidden");
} else {
  document.title = `${product.name} | Nexo Informática`;
  qs("#product-art").innerHTML = productArt(product.motif);
  qs("#product-category").textContent = product.category;
  qs("#product-name").textContent = product.name;
  qs("#product-description").textContent = product.description;
  qs("#product-price").textContent = formatCurrency(product.price);
  qs("#product-rating").innerHTML = `${icon("star")} ${product.rating.toFixed(1)} · ${product.sold} vendidos`;
  qs("#product-sold").textContent = `Novo · ${product.sold} vendidos`;
  qs("#product-old-price").innerHTML = product.oldPrice
    ? `${formatCurrency(product.oldPrice)} <span>${Math.round((1 - product.price / product.oldPrice) * 100)}% OFF</span>`
    : "";
  qs("#product-installments").textContent = installmentLabel(product.price);
  qs("#product-shipping").innerHTML = `${icon("truck")} ${product.shipping}`;
  qs("#product-includes").innerHTML = product.includes
    .map((item) => `<li>${icon("check")} ${item}</li>`)
    .join("");
  detail.classList.remove("hidden");
  updateBuyLink();
  quantityInput.addEventListener("input", updateBuyLink);
  // Adiciona à sacola e abre o painel lateral.
  qs("#add-cart-button")?.addEventListener("click", () => {
    addToCart(product.id, Number(quantityInput.value) || 1);
    document.querySelector("[data-cart-open]")?.click();
  });
}

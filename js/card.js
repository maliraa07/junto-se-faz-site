import { formatCurrency, installmentLabel } from "./products.js?v=frete";
import { productArt } from "./art.js?v=icons";
import { icon } from "./icons.js?v=frete";

// Monta o HTML de um card da vitrine.
export function renderProductCard(product) {
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;

  return `
    <article class="product-card reveal">
      <a class="product-art" href="produto.html?id=${product.id}" aria-label="Ver ${product.name}">
        ${product.badge ? `<span class="product-badge ${product.badge === "Oferta" ? "is-offer" : "is-best"}">${product.badge}</span>` : ""}
        ${discount ? `<span class="offtag">${discount}% off</span>` : ""}
        ${productArt(product.motif)}
      </a>
      <div class="product-body">
        <p class="product-meta">${product.category}</p>
        <h3><a href="produto.html?id=${product.id}">${product.name}</a></h3>
        <p class="product-summary">${product.summary}</p>
        <p class="product-rating">${icon("star")} ${product.rating.toFixed(1)} · ${product.sold} vendidos</p>
        <p class="price">${product.oldPrice ? `<span class="old-price">${formatCurrency(product.oldPrice)}</span> ` : ""}${formatCurrency(product.price)}</p>
        <p class="installments">${installmentLabel(product.price)}</p>
        <p class="shipping">${icon("truck")} ${product.shipping}</p>
        <div class="card-actions">
          <a class="btn btn-ghost btn-block" href="produto.html?id=${product.id}">Ver produto</a>
          <button class="btn btn-block" type="button" data-add-cart="${product.id}">Adicionar à sacola</button>
        </div>
      </div>
    </article>
  `;
}

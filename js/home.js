import { categories, getProductById, products } from "./products.js?v=frete";
import { renderProductCard } from "./card.js?v=frete";
import { qs } from "./ui.js?v=frete";

const grid = qs("#product-grid");
const featuredGrid = qs("#featured-grid");
const searchInput = qs("#search-input");
const categoryBar = qs("#category-bar");
const resultCount = qs("#result-count");
const emptyState = qs("#empty-state");

let activeCategory = "Todos";
let query = "";

function filteredProducts() {
  return products.filter((product) => {
    const matchesCategory = activeCategory === "Todos" || product.category === activeCategory;
    const haystack = `${product.name} ${product.category} ${product.summary}`.toLowerCase();
    return matchesCategory && haystack.includes(query);
  });
}

function setCategory(category) {
  activeCategory = category;
  categoryBar.querySelectorAll(".chip").forEach((chip) => {
    chip.classList.toggle("is-active", chip.dataset.category === category);
  });
  renderCatalog();
}

function renderCatalog() {
  const list = filteredProducts();
  grid.innerHTML = list.map(renderProductCard).join("");
  resultCount.textContent = `${list.length} produto${list.length === 1 ? "" : "s"}`;
  emptyState.hidden = list.length > 0;
  document.dispatchEvent(new Event("nexo:reveal"));
}

function renderFeatured() {
  const featured = ["teclado-k75", "ssd-1tb", "monitor-24"]
    .map(getProductById)
    .filter(Boolean);
  featuredGrid.innerHTML = featured.map(renderProductCard).join("");
}

function startCountdown() {
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  const tick = () => {
    const diff = Math.max(0, end.getTime() - Date.now());
    const hours = String(Math.floor(diff / 3_600_000)).padStart(2, "0");
    const minutes = String(Math.floor((diff % 3_600_000) / 60_000)).padStart(2, "0");
    const seconds = String(Math.floor((diff % 60_000) / 1000)).padStart(2, "0");
    qs("#cd-h").textContent = hours;
    qs("#cd-m").textContent = minutes;
    qs("#cd-s").textContent = seconds;
  };

  tick();
  window.setInterval(tick, 1000);
}

categoryBar.innerHTML = categories
  .map(
    (category) => `
      <button class="chip ${category === "Todos" ? "is-active" : ""}" type="button" data-category="${category}">
        ${category}
      </button>
    `,
  )
  .join("");

categoryBar.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  setCategory(button.dataset.category);
});

document.querySelectorAll("[data-jump-category]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setCategory(link.dataset.jumpCategory);
    qs("#catalogo").scrollIntoView({ behavior: "smooth" });
  });
});

searchInput.addEventListener("input", () => {
  query = searchInput.value.trim().toLowerCase();
  renderCatalog();
});

qs("#search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  query = searchInput.value.trim().toLowerCase();
  renderCatalog();
  qs("#catalogo").scrollIntoView({ behavior: "smooth" });
});

const params = new URLSearchParams(window.location.search);
const initialQuery = params.get("q");
const initialCategory = params.get("categoria");

if (initialQuery) {
  query = initialQuery.trim().toLowerCase();
  searchInput.value = initialQuery;
}

renderFeatured();
if (initialCategory && categories.includes(initialCategory)) {
  setCategory(initialCategory);
} else {
  renderCatalog();
}
startCountdown();

if (initialQuery || initialCategory) {
  qs("#catalogo")?.scrollIntoView({ behavior: "smooth" });
}

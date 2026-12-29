import { formatCurrency } from "./products.js?v=frete";
import { addToCart, cartCount, cartLines, cartTotal, setCartQty } from "./cart.js";
import { loadOrder } from "./storage.js";

// Comportamento comum a todas as páginas: menu, sacola e item ativo.

function paintCartCount() {
  document.querySelectorAll("[data-cart-count]").forEach((node) => {
    node.textContent = String(cartCount());
  });
}

// Desenha os itens da sacola ou o estado vazio.
function paintCartDrawer() {
  const body = document.querySelector("#cart-body");
  const foot = document.querySelector("#cart-foot");
  if (!body || !foot) return;

  const lines = cartLines();
  if (!lines.length) {
    body.innerHTML = `<p class="muted">Sua sacola está vazia. Escolha um upgrade na loja.</p>`;
    foot.innerHTML = `<a class="btn btn-block" href="index.html#catalogo">Ver produtos</a>`;
    return;
  }

  body.innerHTML = lines
    .map(
      (line) => `
        <article class="cart-line">
          <div>
            <strong>${line.product.name}</strong>
            <p class="muted">${formatCurrency(line.product.price)}</p>
            <div class="cart-qty">
              <button type="button" data-cart-qty="${line.id}" data-dir="-1" aria-label="Diminuir">−</button>
              <span>${line.qty}</span>
              <button type="button" data-cart-qty="${line.id}" data-dir="1" aria-label="Aumentar">+</button>
            </div>
          </div>
          <b>${formatCurrency(line.lineTotal)}</b>
        </article>
      `,
    )
    .join("");

  foot.innerHTML = `
    <p class="cart-total"><span>Total</span><strong>${formatCurrency(cartTotal())}</strong></p>
    <a class="btn btn-block" href="checkout.html?cart=1">Finalizar compra</a>
  `;
}

function openCart() {
  const drawer = document.querySelector("#cart-drawer");
  const backdrop = document.querySelector("#cart-backdrop");
  if (!drawer || !backdrop) return;
  paintCartDrawer();
  backdrop.hidden = false;
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("lock");
}

function closeCart() {
  const drawer = document.querySelector("#cart-drawer");
  const backdrop = document.querySelector("#cart-backdrop");
  if (!drawer || !backdrop) return;
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  backdrop.hidden = true;
  document.body.classList.remove("lock");
}

function closeMenu() {
  document.querySelector("#nav-panel")?.classList.remove("open");
  document.querySelector("[data-menu-toggle]")?.setAttribute("aria-expanded", "false");
}

// Abre ou fecha o menu do celular.
function toggleMenu() {
  const panel = document.querySelector("#nav-panel");
  const button = document.querySelector("[data-menu-toggle]");
  if (!panel || !button) return;
  const open = !panel.classList.contains("open");
  panel.classList.toggle("open", open);
  button.setAttribute("aria-expanded", String(open));
}

// Marca no menu a página ou a seção atual.
function markActiveNav() {
  const path = location.pathname.split("/").pop() || "index.html";
  const hash = location.hash;
  document.querySelectorAll(".nav a, #nav-panel a").forEach((link) => {
    const href = link.getAttribute("href") || "";
    let active = false;
    if (href === "index.html" || href === "./" || href === "/" || href === "#inicio") {
      active = path === "index.html" && (!hash || hash === "#inicio");
    } else if (href.includes("#ofertas")) {
      active = path === "index.html" && hash === "#ofertas";
    } else if (href.includes("#catalogo")) {
      active = (path === "index.html" && hash === "#catalogo") || path === "produto.html";
    } else if (href.includes("pagamento.html") || href.includes("#como-funciona")) {
      active = path === "pagamento.html" || path === "checkout.html";
    }
    link.classList.toggle("is-active", active);
  });
}

document.addEventListener("click", (event) => {
  const add = event.target.closest("[data-add-cart]");
  if (add) {
    event.preventDefault();
    addToCart(add.dataset.addCart, Number(add.dataset.qty) || 1);
    openCart();
    return;
  }

  if (event.target.closest("[data-cart-open]")) {
    openCart();
    return;
  }

  if (event.target.closest("[data-cart-close]")) {
    closeCart();
    return;
  }

  if (event.target.closest("[data-menu-toggle]")) {
    toggleMenu();
    return;
  }

  const qtyButton = event.target.closest("[data-cart-qty]");
  if (qtyButton) {
    const line = cartLines().find((item) => item.id === qtyButton.dataset.cartQty);
    if (!line) return;
    setCartQty(line.id, line.qty + Number(qtyButton.dataset.dir));
  }

  if (event.target.closest("#nav-panel a")) closeMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
    closeMenu();
  }
});

// Quando a sacola muda, atualiza o número no cabeçalho e o painel.
document.addEventListener("nexo:cart", () => {
  paintCartCount();
  paintCartDrawer();
});

const paymentLink = document.querySelector("[data-nav-payment]");
if (paymentLink && loadOrder()?.payment) {
  paymentLink.setAttribute("href", "pagamento.html");
}

paintCartCount();
paintCartDrawer();
markActiveNav();
window.addEventListener("hashchange", markActiveNav);

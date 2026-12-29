import { getProductById, formatCurrency } from "./products.js?v=frete";
import { formatCep, formatCpf, formatPhone } from "./format.js";
import { validateCheckout } from "./validation.js";
import { lookupCep } from "./cep.js";
import { createPayment } from "./gateway/mock-juntosefaz.js";
import { saveOrder } from "./storage.js";
import { cartLines, cartTotal, clearCart } from "./cart.js";
import {
  announce,
  clearFieldErrors,
  qs,
  setBusy,
  setFieldError,
  showBanner,
} from "./ui.js";

// Checkout: checkout.html?id=... para um produto, ou checkout.html?cart=1 para a sacola.
const params = new URLSearchParams(window.location.search);
const cartMode = params.get("cart") === "1";
const lines = cartMode ? cartLines() : [];
const product = cartMode ? lines[0]?.product ?? null : getProductById(params.get("id"));
const initialQuantity = Number(params.get("q")) || 1;
const form = qs("#checkout-form");
const view = qs("#checkout-view");
const missing = qs("#checkout-missing");
const payButton = qs("#pay-button");

// Atualiza nome, quantidade e total no resumo lateral.
function updateSummary() {
  if (cartMode) {
    const current = cartLines();
    qs("#summary-name").textContent = current.map((line) => `${line.qty} × ${line.product.name}`).join(", ");
    qs("#summary-qty").textContent = String(current.reduce((total, line) => total + line.qty, 0));
    qs("#summary-total").textContent = formatCurrency(cartTotal());
    return;
  }

  const quantity = Number(qs("#quantity").value) || 1;
  qs("#summary-name").textContent = product.name;
  qs("#summary-qty").textContent = String(quantity);
  qs("#summary-total").textContent = formatCurrency(product.price * quantity);
}

// Aplica máscaras enquanto a pessoa digita.
function bindMasks() {
  qs("#cpf").addEventListener("input", (event) => {
    event.target.value = formatCpf(event.target.value);
  });
  qs("#phone").addEventListener("input", (event) => {
    event.target.value = formatPhone(event.target.value);
  });
  qs("#cep").addEventListener("input", (event) => {
    event.target.value = formatCep(event.target.value);
  });
  qs("#state").addEventListener("input", (event) => {
    event.target.value = event.target.value.replace(/[^a-zA-Z]/g, "").slice(0, 2).toUpperCase();
  });
}

// Ao sair do CEP, tenta completar o endereço pelo ViaCEP.
async function fillAddressFromCep() {
  const cep = qs("#cep").value;
  qs("#cep-hint").textContent = "Consultando CEP...";
  try {
    const address = await lookupCep(cep);
    if (address.street) qs("#street").value = address.street;
    if (address.district) qs("#district").value = address.district;
    if (address.city) qs("#city").value = address.city;
    if (address.state) qs("#state").value = address.state;
    qs("#cep-hint").textContent = "Endereço preenchido pelo CEP. Confira antes de continuar.";
    setFieldError("cep", "");
  } catch (error) {
    qs("#cep-hint").textContent = "Não foi possível completar o endereço automaticamente.";
    if (error.code === "cep_not_found") {
      setFieldError("cep", "CEP não encontrado.");
    }
  }
}

if (!product) {
  // Sem produto e sem sacola, o checkout não pode começar.
  missing.classList.remove("hidden");
} else {
  view.classList.remove("hidden");
  qs("#quantity").value = String(Math.min(5, Math.max(1, cartMode ? lines[0].qty : initialQuantity)));
  if (cartMode) qs("#quantity").closest(".field").hidden = true;
  qs("#back-link").href = cartMode ? "index.html#catalogo" : `produto.html?id=${product.id}`;
  updateSummary();
  bindMasks();
  qs("#quantity").addEventListener("input", updateSummary);
  qs("#cep").addEventListener("blur", fillAddressFromCep);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFieldErrors(form);
    showBanner("", "notice");
    qs("#page-banner").hidden = true;

    const formData = Object.fromEntries(new FormData(form).entries());
    // No modo sacola a quantidade já está nos itens, então a validação usa 1.
    if (cartMode) formData.quantity = "1";
    const result = validateCheckout(formData, product);

    if (!result.valid) {
      Object.entries(result.errors).forEach(([field, message]) => setFieldError(field, message));
      const firstInvalid = form.querySelector("[aria-invalid='true']");
      firstInvalid?.focus();
      announce("Há campos para corrigir antes de iniciar o pagamento.");
      showBanner("Revise os campos destacados. O pagamento ainda não foi iniciado.", "error");
      return;
    }

    setBusy(payButton, true, "Iniciando pagamento...");
    announce("Iniciando o pagamento de demonstração.");

    try {
      const currentLines = cartMode ? cartLines() : [{ product, qty: result.values.quantity, lineTotal: product.price * result.values.quantity }];
      const amount = Number(currentLines.reduce((total, line) => total + line.lineTotal, 0).toFixed(2));
      const quantity = currentLines.reduce((total, line) => total + line.qty, 0);
      const productName = currentLines.map((line) => `${line.qty} × ${line.product.name}`).join(", ");
      // Chama o mock, não a API real da Juntos Se Faz.
      const payment = await createPayment({
        amount,
        reference: `nexo-${product.id}-${Date.now()}`,
        name: result.values.name,
        email: result.values.email,
        description: productName,
      });

      saveOrder({
        productId: product.id,
        productName,
        unitPrice: product.price,
        quantity,
        amount,
        items: currentLines.map((line) => ({ id: line.product.id, name: line.product.name, qty: line.qty })),
        customer: result.values,
        payment,
        expiresAt: Date.now() + 15 * 60 * 1000,
      });
      if (cartMode) clearCart();

      window.location.href = "pagamento.html";
    } catch (error) {
      setBusy(payButton, false);
      const message =
        error.code === "invalid_amount"
          ? "O valor do pedido é inválido. Volte ao produto e tente de novo."
          : "Não foi possível iniciar o pagamento de demonstração. Tente novamente.";
      showBanner(message, "error");
      announce(message);
    }
  });
}

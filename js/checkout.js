import { getProductById, formatCurrency } from "./products.js?v=loja";
import { formatCep, formatCpf, formatPhone } from "./format.js";
import { validateCheckout } from "./validation.js";
import { lookupCep } from "./cep.js";
import { createPayment } from "./gateway/mock-juntosefaz.js";
import { saveOrder } from "./storage.js";
import {
  announce,
  clearFieldErrors,
  qs,
  setBusy,
  setFieldError,
  showBanner,
} from "./ui.js";

const params = new URLSearchParams(window.location.search);
const product = getProductById(params.get("id"));
const initialQuantity = Number(params.get("q")) || 1;
const form = qs("#checkout-form");
const view = qs("#checkout-view");
const missing = qs("#checkout-missing");
const payButton = qs("#pay-button");

function updateSummary() {
  const quantity = Number(qs("#quantity").value) || 1;
  qs("#summary-name").textContent = product.name;
  qs("#summary-qty").textContent = String(quantity);
  qs("#summary-total").textContent = formatCurrency(product.price * quantity);
}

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
  missing.classList.remove("hidden");
} else {
  view.classList.remove("hidden");
  qs("#quantity").value = String(Math.min(5, Math.max(1, initialQuantity)));
  qs("#back-link").href = `produto.html?id=${product.id}`;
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
      const amount = Number((product.price * result.values.quantity).toFixed(2));
      const payment = await createPayment({
        amount,
        reference: `nexo-${product.id}-${Date.now()}`,
        name: result.values.name,
        email: result.values.email,
        description: `${result.values.quantity} × ${product.name}`,
      });

      saveOrder({
        productId: product.id,
        productName: product.name,
        unitPrice: product.price,
        quantity: result.values.quantity,
        amount,
        customer: result.values,
        payment,
        expiresAt: Date.now() + 15 * 60 * 1000,
      });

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

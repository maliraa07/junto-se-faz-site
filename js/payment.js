import { formatCurrency } from "./products.js?v=frete";
import { formatTimer } from "./format.js";
import { applyDemoStatus, cancelPayment } from "./gateway/mock-juntosefaz.js";
import { loadOrder, saveOrder } from "./storage.js";
import { announce, qs, setBusy } from "./ui.js";

// Textos de cada estado mostrado na tela. Nenhum deles representa aprovação real.
const STATUS_VIEW = {
  pending: {
    title: "Pagamento iniciado",
    copy: "O mock gerou um Pix de demonstração. O pagamento permanece pendente: não há confirmação da gateway e nenhuma aprovação é simulada.",
    pill: "Pendente · mock",
  },
  cancelled: {
    title: "Pagamento cancelado",
    copy: "O pagamento de demonstração foi cancelado. Nenhuma cobrança real foi feita.",
    pill: "Cancelado · mock",
  },
  declined: {
    title: "Pagamento recusado",
    copy: "O mock mostrou uma recusa de interface. Isso não é uma recusa real da gateway.",
    pill: "Recusado · mock",
  },
  failed: {
    title: "Falha no pagamento",
    copy: "O mock mostrou uma falha de interface. Você pode voltar à loja e iniciar outro pedido de demonstração.",
    pill: "Falhou · mock",
  },
};

const SUCCESS_PREVIEW = {
  title: "Prévia da tela de sucesso",
  copy: "Esta é só a aparência da interface. O pagamento não foi aprovado, nem pelo mock nem pela Juntos Se Faz.",
  pill: "Prévia · não aprovado",
};

let currentOrder = loadOrder();
const view = qs("#payment-view");
const missing = qs("#payment-missing");
let timerId = null;
let showingSuccessPreview = false;

// Atualiza título, Pix, resumo e status na tela.
function render(current) {
  const status = current.payment.status;
  const viewCopy = showingSuccessPreview ? SUCCESS_PREVIEW : (STATUS_VIEW[status] ?? STATUS_VIEW.failed);
  const pill = qs("#status-pill");

  qs("#status-title").textContent = viewCopy.title;
  qs("#status-copy").textContent = viewCopy.copy;
  pill.textContent = viewCopy.pill;
  pill.className = showingSuccessPreview ? "status-pill status-preview" : `status-pill status-${status}`;
  qs("#pix-code").textContent = current.payment.pix_code;
  qs("#pending-box").classList.toggle("hidden", status !== "pending" || showingSuccessPreview);
  qs("#order-product").textContent = current.productName.includes("×")
    ? current.productName
    : `${current.quantity} × ${current.productName}`;
  qs("#order-customer").textContent = current.customer.name;
  qs("#order-total").textContent = formatCurrency(current.amount);
  qs("#order-reference").textContent = current.payment.reference;
  qs("#order-environment").textContent = "mock local · sem aprovação";
  qs("#order-status").textContent = current.payment.status;
  announce(viewCopy.title);
}

// Conta o tempo restante. Se zerar com o Pix ainda pendente, o mock marca falha.
function startTimer(current) {
  const timer = qs("#timer");
  const tick = () => {
    const remaining = Math.ceil((current.expiresAt - Date.now()) / 1000);
    timer.textContent = formatTimer(remaining);
    if (remaining <= 0 && current.payment.status === "pending") {
      window.clearInterval(timerId);
      applyDemoStatus(current.payment, "failed").then((payment) => {
        const next = { ...current, payment };
        saveOrder(next);
        showingSuccessPreview = false;
        render(next);
      });
    }
  };
  tick();
  timerId = window.setInterval(tick, 1000);
}

if (!currentOrder?.payment) {
  missing.classList.remove("hidden");
} else {
  // Segurança extra: se alguém gravar approved na sessão, a tela volta para pending.
  if (currentOrder.payment.status === "approved") {
    currentOrder = {
      ...currentOrder,
      payment: { ...currentOrder.payment, status: "pending", approvalSimulated: false },
    };
    saveOrder(currentOrder);
  }

  view.classList.remove("hidden");
  render(currentOrder);
  if (currentOrder.payment.status === "pending") startTimer(currentOrder);

  qs("#copy-button").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(currentOrder.payment.pix_code);
      announce("Código de demonstração copiado.");
    } catch {
      announce("Não foi possível copiar automaticamente. Selecione o código e copie manualmente.");
    }
  });

  qs("#cancel-button").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    setBusy(button, true, "Cancelando...");
    const payment = await cancelPayment(currentOrder.payment);
    currentOrder = { ...currentOrder, payment };
    saveOrder(currentOrder);
    showingSuccessPreview = false;
    window.clearInterval(timerId);
    render(currentOrder);
    setBusy(button, false);
  });

  // Só troca o visual. O status do mock continua o mesmo.
  qs("#preview-success").addEventListener("click", () => {
    showingSuccessPreview = true;
    render(currentOrder);
  });

  qs("#close-preview").addEventListener("click", () => {
    showingSuccessPreview = false;
    render(currentOrder);
  });

  document.querySelectorAll("[data-demo-status]").forEach((button) => {
    button.addEventListener("click", async () => {
      setBusy(button, true, "Atualizando...");
      const payment = await applyDemoStatus(currentOrder.payment, button.dataset.demoStatus);
      currentOrder = { ...currentOrder, payment };
      saveOrder(currentOrder);
      showingSuccessPreview = false;
      window.clearInterval(timerId);
      render(currentOrder);
      setBusy(button, false);
    });
  });
}

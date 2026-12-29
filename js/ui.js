// Atalho para buscar um elemento na página.
export function qs(selector, root = document) {
  return root.querySelector(selector);
}

export function setText(selector, value) {
  const element = qs(selector);
  if (element) element.textContent = value;
}

// Mostra um aviso no topo do checkout ou do pagamento.
export function showBanner(message, tone = "notice") {
  const banner = qs("#page-banner");
  if (!banner) return;
  banner.hidden = false;
  banner.className = tone === "error" ? "banner" : "notice";
  banner.textContent = message;
}

// Marca o campo como inválido e escreve a mensagem ao lado do input.
export function setFieldError(fieldName, message) {
  const input = qs(`[name="${fieldName}"]`);
  const error = qs(`#error-${fieldName}`);
  if (input) {
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }
  if (error) {
    error.textContent = message ?? "";
  }
}

// Limpa os erros antes de uma nova tentativa de envio.
export function clearFieldErrors(form) {
  form.querySelectorAll("[aria-invalid]").forEach((input) => {
    input.setAttribute("aria-invalid", "false");
  });
  form.querySelectorAll(".error").forEach((error) => {
    error.textContent = "";
  });
}

// Anuncia mudanças para leitores de tela pela região aria-live.
export function announce(message) {
  const live = qs("#live-region");
  if (live) live.textContent = message;
}

// Coloca o botão em carregamento e depois devolve o texto original.
export function setBusy(button, busy, busyLabel) {
  if (!button) return;
  if (busy) {
    button.dataset.label = button.innerHTML;
    button.disabled = true;
    button.innerHTML = `<span class="spinner" aria-hidden="true"></span>${busyLabel}`;
  } else {
    button.disabled = false;
    if (button.dataset.label) button.innerHTML = button.dataset.label;
  }
}

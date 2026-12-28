export function qs(selector, root = document) {
  return root.querySelector(selector);
}

export function setText(selector, value) {
  const element = qs(selector);
  if (element) element.textContent = value;
}

export function showBanner(message, tone = "notice") {
  const banner = qs("#page-banner");
  if (!banner) return;
  banner.hidden = false;
  banner.className = tone === "error" ? "banner" : "notice";
  banner.textContent = message;
}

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

export function clearFieldErrors(form) {
  form.querySelectorAll("[aria-invalid]").forEach((input) => {
    input.setAttribute("aria-invalid", "false");
  });
  form.querySelectorAll(".error").forEach((error) => {
    error.textContent = "";
  });
}

export function announce(message) {
  const live = qs("#live-region");
  if (live) live.textContent = message;
}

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

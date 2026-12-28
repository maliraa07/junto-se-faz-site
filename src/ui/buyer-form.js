import { formatCpf, formatPhone } from '../domain/masks.js';
import { hasErrors, validateBuyer, validateField } from '../domain/validators.js';
import { applyMask } from './dom.js';

const FIELDS = ['name', 'email', 'cpf', 'phone'];
const MASKS = { cpf: formatCpf, phone: formatPhone };

/**
 * Dados do comprador. O erro aparece ao sair do campo; depois disso,
 * é reavaliado a cada tecla para sumir assim que a pessoa corrigir.
 */
export function createBuyerForm(root) {
  const fieldset = root.querySelector('[data-buyer]');
  const inputs = Object.fromEntries(
    FIELDS.map((field) => [field, fieldset.querySelector(`[name="${field}"]`)]),
  );

  function showError(field, message) {
    const input = inputs[field];
    fieldset.querySelector(`#${field}-error`).textContent = message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  for (const [field, input] of Object.entries(inputs)) {
    input.addEventListener('input', () => {
      if (MASKS[field]) applyMask(input, MASKS[field]);
      if (input.hasAttribute('aria-invalid')) showError(field, validateField(field, input.value));
    });
    input.addEventListener('blur', () => {
      // Passar pelo campo vazio sem digitar não é erro; o envio cobra o preenchimento.
      if (input.value) showError(field, validateField(field, input.value));
    });
  }

  function getValues() {
    return Object.fromEntries(FIELDS.map((field) => [field, inputs[field].value]));
  }

  return {
    getValues,

    render({ busy }) {
      fieldset.disabled = busy;
    },

    /** Valida tudo, mostra os erros e informa se os dados estão corretos. */
    validate() {
      const errors = validateBuyer(getValues());
      for (const field of FIELDS) showError(field, errors[field]);
      return !hasErrors(errors);
    },

    focusFirstError() {
      FIELDS.map((field) => inputs[field])
        .find((input) => input.hasAttribute('aria-invalid'))
        ?.focus();
    },

    clear() {
      for (const field of FIELDS) {
        inputs[field].value = '';
        showError(field, '');
      }
    },
  };
}

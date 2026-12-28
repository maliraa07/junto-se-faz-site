import { onlyDigits } from './masks.js';

/**
 * Validações dos dados do comprador.
 * Cada função devolve a mensagem de erro, ou uma string vazia quando o valor é válido.
 */

const NAME_PATTERN = /^\p{L}[\p{L}\s'.-]*$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateName(value) {
  const name = String(value ?? '').trim().replace(/\s+/g, ' ');

  if (!name) return 'Informe seu nome completo.';
  if (name.length > 100) return 'O nome deve ter no máximo 100 caracteres.';
  if (!NAME_PATTERN.test(name)) return 'Use apenas letras no nome.';
  if (name.split(' ').length < 2) return 'Informe nome e sobrenome.';
  return '';
}

export function validateEmail(value) {
  const email = String(value ?? '').trim();

  if (!email) return 'Informe seu e-mail.';
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return 'Informe um e-mail válido, como nome@exemplo.com.';
  }
  return '';
}

/** Calcula um dígito verificador do CPF a partir dos dígitos anteriores. */
function cpfCheckDigit(digits) {
  const sum = digits
    .split('')
    .reduce((total, digit, index) => total + Number(digit) * (digits.length + 1 - index), 0);
  const remainder = (sum * 10) % 11;
  return remainder === 10 ? 0 : remainder;
}

export function isValidCpf(value) {
  const digits = onlyDigits(value);

  if (digits.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(digits)) return false; // 000.000.000-00, 111.111.111-11...

  const first = cpfCheckDigit(digits.slice(0, 9));
  const second = cpfCheckDigit(digits.slice(0, 10));
  return first === Number(digits[9]) && second === Number(digits[10]);
}

export function validateCpf(value) {
  const digits = onlyDigits(value);

  if (!digits) return 'Informe seu CPF.';
  if (digits.length !== 11) return 'O CPF deve ter 11 dígitos.';
  if (!isValidCpf(digits)) return 'CPF inválido. Confira os números digitados.';
  return '';
}

/** O celular é opcional: só é validado quando preenchido. */
export function validatePhone(value) {
  const digits = onlyDigits(value);
  const example = 'Informe o celular com DDD, como (11) 91234-5678.';

  if (!digits) return '';
  if (digits.length !== 11) return example;
  if (!/^[1-9][1-9]9/.test(digits)) return example;
  return '';
}

const FIELD_VALIDATORS = {
  name: validateName,
  email: validateEmail,
  cpf: validateCpf,
  phone: validatePhone,
};

/** Valida um campo pelo nome. Campos desconhecidos são considerados válidos. */
export function validateField(field, value) {
  const validator = FIELD_VALIDATORS[field];
  return validator ? validator(value) : '';
}

/** Valida todos os campos do comprador e devolve um mapa campo -> mensagem. */
export function validateBuyer(buyer) {
  const errors = {};
  for (const field of Object.keys(FIELD_VALIDATORS)) {
    errors[field] = validateField(field, buyer[field]);
  }
  return errors;
}

export function hasErrors(errors) {
  return Object.values(errors).some(Boolean);
}

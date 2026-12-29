import { onlyDigits } from "./format.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Exige nome e sobrenome, só com letras.
const NAME_PATTERN = /^[A-Za-zÀ-ÿ]+(?:[ '\-][A-Za-zÀ-ÿ]+)+$/;

// Valida o CPF pelos dois dígitos verificadores.
export function isValidCpf(value) {
  const cpf = onlyDigits(value);
  // Recusa tamanho errado e sequências como 111.111.111-11.
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
    return false;
  }

  const calcDigit = (base) => {
    const sum = base
      .split("")
      .reduce((total, digit, index) => total + Number(digit) * (base.length + 1 - index), 0);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };

  const first = calcDigit(cpf.slice(0, 9));
  const second = calcDigit(cpf.slice(0, 10));
  return first === Number(cpf[9]) && second === Number(cpf[10]);
}

// Valida o checkout antes de chamar o mock. Se houver erro, o pagamento não começa.
export function validateCheckout(fields, product) {
  const errors = {};
  const name = String(fields.name ?? "").trim();
  const email = String(fields.email ?? "").trim();
  const cpf = onlyDigits(fields.cpf);
  const phone = onlyDigits(fields.phone);
  const cep = onlyDigits(fields.cep);
  const street = String(fields.street ?? "").trim();
  const number = String(fields.number ?? "").trim();
  const district = String(fields.district ?? "").trim();
  const city = String(fields.city ?? "").trim();
  const state = String(fields.state ?? "").trim().toUpperCase();
  const quantity = Number(fields.quantity);

  if (!product) {
    errors.product = "Escolha um produto válido para continuar.";
  }

  if (!NAME_PATTERN.test(name)) {
    errors.name = "Informe nome e sobrenome, usando apenas letras.";
  }

  if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Informe um e-mail válido, como nina@exemplo.com.";
  }

  if (!isValidCpf(cpf)) {
    errors.cpf = "Informe um CPF válido.";
  }

  if (phone.length < 10 || phone.length > 11) {
    errors.phone = "Informe um telefone com DDD, com 10 ou 11 dígitos.";
  }

  if (cep.length !== 8) {
    errors.cep = "Informe um CEP com 8 dígitos.";
  }

  if (street.length < 3) {
    errors.street = "Informe o nome da rua.";
  }

  if (!number) {
    errors.number = "Informe o número. Use S/N se não houver.";
  }

  if (district.length < 2) {
    errors.district = "Informe o bairro.";
  }

  if (city.length < 2) {
    errors.city = "Informe a cidade.";
  }

  if (!/^[A-Z]{2}$/.test(state)) {
    errors.state = "Informe a UF com 2 letras.";
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 5) {
    errors.quantity = "A quantidade deve ser um número inteiro entre 1 e 5.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    values: {
      name,
      email,
      cpf,
      phone,
      cep,
      street,
      number,
      complement: String(fields.complement ?? "").trim(),
      district,
      city,
      state,
      quantity,
    },
  };
}

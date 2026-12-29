import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isValidCpf, validateCheckout } from "../js/validation.js";
import { getProductById } from "../js/products.js";

const product = getProductById("teclado-k75");

const validFields = {
  name: "Nina Souza",
  email: "nina@exemplo.com",
  cpf: "529.982.247-25",
  phone: "(11) 98888-7777",
  cep: "01310-100",
  street: "Avenida Paulista",
  number: "1000",
  district: "Bela Vista",
  city: "São Paulo",
  state: "SP",
  quantity: "1",
};

// Testa a regra dos dígitos verificadores do CPF.
describe("isValidCpf", () => {
  it("aceita um CPF com dígitos verificadores corretos", () => {
    assert.equal(isValidCpf("529.982.247-25"), true);
  });

  it("recusa CPF repetido ou incompleto", () => {
    assert.equal(isValidCpf("111.111.111-11"), false);
    assert.equal(isValidCpf("123"), false);
  });
});

// Testa o checkout: pedido válido, campos vazios e quantidade fora do limite.
describe("validateCheckout", () => {
  it("aceita um pedido completo e válido", () => {
    const result = validateCheckout(validFields, product);
    assert.equal(result.valid, true);
    assert.equal(result.values.quantity, 1);
  });

  it("aponta erros claros quando os campos estão vazios", () => {
    const result = validateCheckout({ quantity: "1" }, product);
    assert.equal(result.valid, false);
    assert.equal(result.errors.name, "Informe nome e sobrenome, usando apenas letras.");
    assert.equal(result.errors.email, "Informe um e-mail válido, como nina@exemplo.com.");
    assert.equal(result.errors.cpf, "Informe um CPF válido.");
  });

  it("recusa quantidade fora do intervalo", () => {
    const result = validateCheckout({ ...validFields, quantity: "9" }, product);
    assert.equal(result.valid, false);
    assert.equal(result.errors.quantity, "A quantidade deve ser um número inteiro entre 1 e 5.");
  });
});

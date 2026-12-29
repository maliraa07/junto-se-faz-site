import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { formatCep, formatCpf, formatPhone, formatTimer } from "../js/format.js";

// Confere se CPF, telefone, CEP e timer saem no formato esperado.
describe("máscaras de formulário", () => {
  it("formata CPF, telefone e CEP", () => {
    assert.equal(formatCpf("52998224725"), "529.982.247-25");
    assert.equal(formatPhone("11988887777"), "(11) 98888-7777");
    assert.equal(formatCep("01310100"), "01310-100");
  });

  it("formata o tempo restante do Pix", () => {
    assert.equal(formatTimer(75), "01:15");
    assert.equal(formatTimer(-3), "00:00");
  });
});

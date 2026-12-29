import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { applyDemoStatus, createPayment, getGatewayLimitations } from "../js/gateway/mock-juntosefaz.js";

// Garante que o mock explica a limitação, cria pending e nunca aprova.
describe("mock da Juntos Se Faz", () => {
  it("explica por que o fluxo real não roda no navegador", () => {
    const limitations = getGatewayLimitations();
    assert.equal(limitations.mode, "mock");
    assert.match(limitations.reason, /token Bearer privado/);
  });

  it("cria um pagamento pendente identificado como mock", async () => {
    const payment = await createPayment({
      amount: 79.9,
      reference: "teste-1",
      name: "Nina Souza",
      email: "nina@exemplo.com",
      description: "1 × Kit Primeiro Ponto",
    });

    assert.equal(payment.status, "pending");
    assert.equal(payment.mock, true);
    assert.equal(payment.simulated, true);
    assert.equal(payment.environment, "mock");
    assert.match(payment.pix_code, /^MOCK_PIX_NOT_PAYABLE_/);
    assert.match(payment.notice, /Não é um retorno da API/);
  });

  it("recusa valor inválido no mesmo espírito da documentação", async () => {
    await assert.rejects(
      () => createPayment({ amount: 0, reference: "teste-2" }),
      (error) => error.code === "invalid_amount",
    );
  });

  it("não simula aprovação real", async () => {
    const pending = await createPayment({
      amount: 39.9,
      reference: "teste-3",
      name: "Nina Souza",
      email: "nina@exemplo.com",
      description: "Cartela",
    });

    assert.equal(pending.status, "pending");
    assert.equal(pending.approvalSimulated, false);

    await assert.rejects(
      () => applyDemoStatus(pending, "approved"),
      (error) => error.code === "approval_not_simulated",
    );
  });
});

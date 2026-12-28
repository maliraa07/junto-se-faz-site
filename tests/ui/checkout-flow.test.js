import { assert, describe, test, waitFor } from '../runner.js';
import { startApp } from '../../src/app.js';
import { createJuntosSeFazClient } from '../../src/gateway/juntos-se-faz-client.js';
import { createMockGateway } from '../../src/gateway/mock-gateway.js';

const tickets = [
  { id: 'a', name: 'Oficina', description: 'Aula', priceCents: 18000 },
  { id: 'b', name: 'Oficina + queima', description: 'Aula e queima', priceCents: 26000 },
];

/** Monta a página real (index.html) na área de testes, com tempos curtos. */
async function openPage() {
  const html = await (await fetch('../index.html')).text();
  const page = new DOMParser().parseFromString(html, 'text/html');
  const root = document.querySelector('[data-sandbox]');
  root.replaceChildren(document.importNode(page.querySelector('main'), true));

  const { transport, simulator } = createMockGateway({ latencyMs: 5 });
  const checkout = startApp(root, {
    client: createJuntosSeFazClient({ transport, timeoutMs: 500 }),
    simulator,
    tickets,
    maxTickets: 4,
    pollIntervalMs: 10,
  });

  const find = (selector) => root.querySelector(selector);
  return {
    find,
    title: () => find('[data-payment-title]').textContent,
    type(name, value) {
      const input = find(`[name="${name}"]`);
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('blur'));
    },
    fillBuyer() {
      this.type('name', 'Maria Oliveira');
      this.type('email', 'maria@example.com');
      this.type('cpf', '52998224725');
    },
    pay: () => find('[data-pay]').click(),
    async payAndWaitPix() {
      this.fillBuyer();
      this.pay();
      await waitFor(() => !find('[data-payment]').hidden);
    },
    close() {
      checkout.destroy();
      root.replaceChildren();
    },
  };
}

/** Garante a limpeza da página mesmo quando o teste falha. */
function pageTest(name, run) {
  test(name, async () => {
    const page = await openPage();
    try {
      await run(page);
    } finally {
      page.close();
    }
  });
}

describe('fluxo na tela · formulário', () => {
  pageTest('enviar vazio mostra os erros e foca o primeiro campo', (page) => {
    page.pay();

    assert.equal(page.find('#name-error').textContent, 'Informe seu nome completo.');
    assert.equal(page.find('#cpf-error').textContent, 'Informe seu CPF.');
    assert.equal(page.find('#phone-error').textContent, '');
    assert.equal(document.activeElement, page.find('#name'));
    assert.equal(page.find('[data-payment]').hidden, true);
  });

  pageTest('o erro some assim que o campo é corrigido', (page) => {
    page.type('email', 'maria@');
    assert.equal(page.find('#email').getAttribute('aria-invalid'), 'true');

    page.type('email', 'maria@example.com');
    assert.equal(page.find('#email').hasAttribute('aria-invalid'), false);
    assert.equal(page.find('#email-error').textContent, '');
  });

  pageTest('aplica as máscaras de CPF e celular', (page) => {
    page.type('cpf', '52998224725');
    page.type('phone', '11912345678');

    assert.equal(page.find('#cpf').value, '529.982.247-25');
    assert.equal(page.find('#phone').value, '(11) 91234-5678');
  });

  pageTest('corrigir o meio do CPF não joga o cursor para o fim', (page) => {
    const cpf = page.find('#cpf');
    page.type('cpf', '52998224725');
    cpf.value = '529.82.247-25'; // apagou o 9 depois do primeiro ponto
    cpf.setSelectionRange(4, 4);
    cpf.dispatchEvent(new Event('input', { bubbles: true }));

    assert.equal(cpf.value, '529.822.472-5');
    assert.equal(cpf.selectionStart, 3);
  });

  pageTest('os botões mudam o total e respeitam o limite', (page) => {
    const add = page.find('[aria-label="Adicionar um ingresso Oficina"]');
    for (let i = 0; i < 6; i += 1) add.click();

    assert.ok(page.find('[data-summary-total]').textContent.includes('720,00'));
    assert.equal(add.getAttribute('aria-disabled'), 'true');
  });

  pageTest('sem ingressos, pede a escolha e não paga', (page) => {
    page.fillBuyer();
    page.find('[aria-label="Remover um ingresso Oficina"]').click();
    page.pay();

    assert.equal(page.find('[data-ticket-error]').textContent, 'Escolha pelo menos um ingresso.');
    assert.equal(page.find('[data-pay-label]').textContent, 'Pagar com Pix');
  });
});

describe('fluxo na tela · pagamento', () => {
  pageTest('mostra o carregamento e depois o código Pix', async (page) => {
    page.fillBuyer();
    page.pay();
    assert.equal(page.find('[data-pay-label]').textContent, 'Gerando o Pix…');
    assert.equal(page.find('[data-buyer]').disabled, true);

    await waitFor(() => !page.find('[data-payment]').hidden);
    assert.ok(page.find('[data-pix-code]').value.startsWith('SIMULATED_PIX_NOT_PAYABLE_'));
    assert.equal(page.find('[data-checkout-form]').hidden, true);
    assert.equal(document.activeElement, page.find('[data-payment-title]'));
  });

  const outcomes = [
    { action: 'approve', title: 'Pagamento aprovado na simulação', next: '[data-restart]' },
    { action: 'decline', title: 'Pagamento recusado', next: '[data-retry]' },
    { action: 'expire', title: 'O Pix expirou', next: '[data-retry]' },
  ];
  for (const { action, title, next } of outcomes) {
    pageTest(`simular "${action}" leva a "${title}"`, async (page) => {
      await page.payAndWaitPix();
      page.find(`[data-simulate="${action}"]`).click();

      await waitFor(() => page.title() === title);
      assert.equal(page.find(next).hidden, false);
      assert.equal(page.find('[data-payment-pending]').hidden, true);
      assert.equal(page.find('[data-simulator]').hidden, true);
    });
  }

  pageTest('cancelar e tentar de novo mantém os dados', async (page) => {
    await page.payAndWaitPix();
    page.find('[data-cancel]').click();
    await waitFor(() => page.title() === 'Pagamento cancelado');

    page.find('[data-retry]').click();

    assert.equal(page.find('[data-checkout-form]').hidden, false);
    assert.equal(page.find('#name').value, 'Maria Oliveira');
  });

  pageTest('depois de aprovado, outro pedido começa com o formulário limpo', async (page) => {
    await page.payAndWaitPix();
    page.find('[data-simulate="approve"]').click();
    await waitFor(() => !page.find('[data-restart]').hidden);

    page.find('[data-restart]').click();

    assert.equal(page.find('#name').value, '');
    assert.equal(page.find('#cpf').value, '');
  });

  const failures = [
    { scenario: 'offline', title: 'Sem conexão com o gateway.' },
    { scenario: 'unavailable', title: 'O gateway está fora do ar.' },
  ];
  for (const { scenario, title } of failures) {
    pageTest(`cenário "${scenario}" mostra o erro e mantém os dados`, async (page) => {
      page.find(`[name="scenario"][value="${scenario}"]`).click();
      page.fillBuyer();
      page.pay();

      await waitFor(() => !page.find('[data-form-alert]').hidden);
      assert.equal(page.find('[data-form-alert-title]').textContent, title);
      assert.equal(document.activeElement, page.find('[data-form-alert]'));
      assert.equal(page.find('#email').value, 'maria@example.com');
    });
  }
});

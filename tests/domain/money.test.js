import { assert, describe, test } from '../runner.js';
import { centsToAmount, formatBRL } from '../../src/domain/money.js';

/** O Intl usa espaço não separável entre "R$" e o número; troca por espaço comum. */
function plain(text) {
  return text.replace(/\u00a0/g, ' ');
}

describe('domain/money', () => {
  test('formata centavos como moeda brasileira', () => {
    assert.equal(plain(formatBRL(18000)), 'R$ 180,00');
    assert.equal(plain(formatBRL(3990)), 'R$ 39,90');
    assert.equal(plain(formatBRL(0)), 'R$ 0,00');
  });

  test('usa ponto como separador de milhar', () => {
    assert.equal(plain(formatBRL(123456)), 'R$ 1.234,56');
  });

  test('converte centavos para o valor decimal enviado ao gateway', () => {
    assert.equal(centsToAmount(3990), 39.9);
    assert.equal(centsToAmount(18000), 180);
    assert.equal(centsToAmount(1), 0.01);
  });
});

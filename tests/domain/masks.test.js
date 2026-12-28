import { assert, describe, test } from '../runner.js';
import { formatCpf, formatPhone, onlyDigits } from '../../src/domain/masks.js';

describe('domain/masks', () => {
  test('mantém somente os dígitos', () => {
    assert.equal(onlyDigits('529.982.247-25'), '52998224725');
    assert.equal(onlyDigits('abc'), '');
    assert.equal(onlyDigits(undefined), '');
  });

  test('formata o CPF aos poucos, enquanto a pessoa digita', () => {
    assert.equal(formatCpf('529'), '529');
    assert.equal(formatCpf('5299'), '529.9');
    assert.equal(formatCpf('5299822'), '529.982.2');
    assert.equal(formatCpf('52998224725'), '529.982.247-25');
  });

  test('descarta dígitos além do tamanho do CPF', () => {
    assert.equal(formatCpf('529982247259999'), '529.982.247-25');
  });

  test('formata celular com nove dígitos', () => {
    assert.equal(formatPhone('11912345678'), '(11) 91234-5678');
  });

  test('formata telefone fixo com oito dígitos', () => {
    assert.equal(formatPhone('1131234567'), '(11) 3123-4567');
  });

  test('formata o telefone aos poucos e permite apagar tudo', () => {
    assert.equal(formatPhone(''), '');
    assert.equal(formatPhone('1'), '(1');
    assert.equal(formatPhone('11'), '(11');
    assert.equal(formatPhone('119'), '(11) 9');
    assert.equal(formatPhone('(11) '), '(11');
  });
});

import { assert, describe, test } from '../runner.js';
import {
  hasErrors,
  isValidCpf,
  validateBuyer,
  validateCpf,
  validateEmail,
  validateName,
  validatePhone,
} from '../../src/domain/validators.js';

describe('domain/validators · nome', () => {
  test('aceita nome e sobrenome, com acentos e hífen', () => {
    assert.equal(validateName('Maria Oliveira'), '');
    assert.equal(validateName('João D\'Ávila'), '');
    assert.equal(validateName('Ana-Clara Sá'), '');
  });

  test('exige preenchimento', () => {
    assert.equal(validateName('   '), 'Informe seu nome completo.');
  });

  test('exige sobrenome', () => {
    assert.equal(validateName('Maria'), 'Informe nome e sobrenome.');
  });

  test('recusa números e símbolos', () => {
    assert.equal(validateName('Maria 123'), 'Use apenas letras no nome.');
    assert.equal(validateName('<b>Maria</b> Silva'), 'Use apenas letras no nome.');
  });

  test('limita o tamanho', () => {
    assert.ok(validateName(`${'a'.repeat(60)} ${'b'.repeat(60)}`) !== '');
  });
});

describe('domain/validators · e-mail', () => {
  test('aceita e-mails comuns', () => {
    assert.equal(validateEmail('maria@example.com'), '');
    assert.equal(validateEmail('  maria.oliveira+ingresso@example.com.br  '), '');
  });

  test('exige preenchimento', () => {
    assert.equal(validateEmail(''), 'Informe seu e-mail.');
  });

  test('recusa formatos inválidos', () => {
    for (const invalid of ['maria', 'maria@', 'maria@example', '@example.com', 'ma ria@example.com']) {
      assert.ok(validateEmail(invalid) !== '', `deveria recusar "${invalid}"`);
    }
  });
});

describe('domain/validators · CPF', () => {
  test('aceita CPF válido, com ou sem máscara', () => {
    assert.ok(isValidCpf('529.982.247-25'));
    assert.ok(isValidCpf('52998224725'));
    assert.equal(validateCpf('529.982.247-25'), '');
  });

  test('exige preenchimento', () => {
    assert.equal(validateCpf(''), 'Informe seu CPF.');
  });

  test('recusa CPF incompleto', () => {
    assert.equal(validateCpf('529.982.247'), 'O CPF deve ter 11 dígitos.');
  });

  test('recusa dígito verificador errado', () => {
    assert.equal(isValidCpf('529.982.247-26'), false);
    assert.equal(validateCpf('529.982.247-26'), 'CPF inválido. Confira os números digitados.');
  });

  test('recusa sequências de dígitos repetidos', () => {
    assert.equal(isValidCpf('111.111.111-11'), false);
    assert.equal(isValidCpf('000.000.000-00'), false);
  });
});

describe('domain/validators · celular', () => {
  test('é opcional', () => {
    assert.equal(validatePhone(''), '');
  });

  test('aceita celular com DDD', () => {
    assert.equal(validatePhone('(11) 91234-5678'), '');
  });

  test('recusa número incompleto, sem o 9 ou com DDD inválido', () => {
    assert.ok(validatePhone('(11) 9123') !== '');
    assert.ok(validatePhone('(11) 31234-5678') !== '');
    assert.ok(validatePhone('(01) 91234-5678') !== '');
  });
});

describe('domain/validators · comprador', () => {
  test('sem erros quando todos os campos são válidos', () => {
    const errors = validateBuyer({
      name: 'Maria Oliveira',
      email: 'maria@example.com',
      cpf: '529.982.247-25',
      phone: '',
    });

    assert.equal(hasErrors(errors), false);
  });

  test('devolve uma mensagem para cada campo inválido', () => {
    const errors = validateBuyer({ name: '', email: 'x', cpf: '123', phone: '1' });

    assert.equal(hasErrors(errors), true);
    assert.ok(errors.name && errors.email && errors.cpf && errors.phone);
  });
});

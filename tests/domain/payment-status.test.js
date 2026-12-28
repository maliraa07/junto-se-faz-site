import { assert, describe, test } from '../runner.js';
import { isFinalStatus, normalizeStatus } from '../../src/domain/payment-status.js';

describe('domain/payment-status', () => {
  test('mantém os status conhecidos', () => {
    for (const status of ['pending', 'approved', 'declined', 'failed', 'cancelled', 'expired']) {
      assert.equal(normalizeStatus(status), status);
    }
  });

  test('status desconhecido nunca vira sucesso: continua pendente', () => {
    assert.equal(normalizeStatus('confirmed'), 'pending');
    assert.equal(normalizeStatus(undefined), 'pending');
    assert.equal(normalizeStatus('APPROVED'), 'pending');
  });

  test('somente o status pendente ainda pode mudar', () => {
    assert.equal(isFinalStatus('pending'), false);
    assert.equal(isFinalStatus('approved'), true);
    assert.equal(isFinalStatus('cancelled'), true);
  });
});

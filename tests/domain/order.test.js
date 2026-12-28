import { assert, describe, test } from '../runner.js';
import {
  buildOrder,
  countTickets,
  createOrderReference,
  describeOrder,
  setQuantity,
} from '../../src/domain/order.js';

const tickets = [
  { id: 'a', name: 'Oficina', priceCents: 18000 },
  { id: 'b', name: 'Oficina + queima', priceCents: 26000 },
];

describe('domain/order', () => {
  test('soma a quantidade de ingressos', () => {
    assert.equal(countTickets({}), 0);
    assert.equal(countTickets({ a: 2, b: 1 }), 3);
  });

  test('altera a quantidade sem modificar o objeto original', () => {
    const before = { a: 1 };
    const after = setQuantity(before, 'a', 2, 4);

    assert.deepEqual(after, { a: 2 });
    assert.deepEqual(before, { a: 1 });
  });

  test('não permite quantidade negativa', () => {
    assert.deepEqual(setQuantity({ a: 0 }, 'a', -1, 4), { a: 0 });
  });

  test('respeita o limite total de ingressos por compra', () => {
    assert.deepEqual(setQuantity({ a: 3, b: 1 }, 'b', 2, 4), { a: 3, b: 1 });
    assert.deepEqual(setQuantity({ a: 1 }, 'a', 9, 4), { a: 4 });
  });

  test('trata quantidade inválida como zero', () => {
    assert.deepEqual(setQuantity({ a: 2 }, 'a', Number.NaN, 4), { a: 0 });
  });

  test('monta itens e total a partir do catálogo', () => {
    const order = buildOrder(tickets, { a: 2, b: 1 });

    assert.equal(order.items.length, 2);
    assert.equal(order.items[0].subtotalCents, 36000);
    assert.equal(order.totalCents, 62000);
    assert.equal(order.ticketCount, 3);
  });

  test('ignora ingressos com quantidade zero', () => {
    const order = buildOrder(tickets, { a: 0, b: 1 });

    assert.equal(order.items.length, 1);
    assert.equal(order.items[0].ticketId, 'b');
  });

  test('pedido vazio tem total zero', () => {
    const order = buildOrder(tickets, {});

    assert.deepEqual(order.items, []);
    assert.equal(order.totalCents, 0);
    assert.equal(order.ticketCount, 0);
  });

  test('descreve o pedido em texto', () => {
    const order = buildOrder(tickets, { a: 2, b: 1 });
    assert.equal(describeOrder(order), '2x Oficina, 1x Oficina + queima');
  });

  test('gera referências únicas no formato esperado', () => {
    const first = createOrderReference();
    const second = createOrderReference();

    assert.ok(/^pedido-[0-9a-f]{12}$/.test(first), `formato inesperado: ${first}`);
    assert.ok(first !== second, 'as referências deveriam ser diferentes');
  });
});

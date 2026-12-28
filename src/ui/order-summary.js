import { formatBRL } from '../domain/money.js';
import { createElement } from './dom.js';

/** Resumo do pedido e botão de pagamento. */
export function createOrderSummary(root) {
  const items = root.querySelector('[data-summary-items]');
  const empty = root.querySelector('[data-summary-empty]');
  const total = root.querySelector('[data-summary-total]');
  const payButton = root.querySelector('[data-pay]');
  const payLabel = root.querySelector('[data-pay-label]');
  const paySpinner = root.querySelector('[data-pay-spinner]');

  return {
    render({ order }, { busy }) {
      items.replaceChildren(
        ...order.items.map((item) =>
          createElement('li', {}, [
            createElement('span', { text: `${item.quantity}x ${item.name}` }),
            createElement('span', { text: formatBRL(item.subtotalCents) }),
          ]),
        ),
      );
      empty.hidden = order.items.length > 0;

      const totalText = formatBRL(order.totalCents);
      if (total.textContent !== totalText) total.textContent = totalText;

      payButton.setAttribute('aria-disabled', String(busy));
      paySpinner.hidden = !busy;
      payLabel.textContent = busy ? 'Gerando o Pix…' : 'Pagar com Pix';
    },
  };
}

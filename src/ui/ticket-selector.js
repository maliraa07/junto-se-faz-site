import { formatBRL } from '../domain/money.js';
import { createElement } from './dom.js';

/** Lista de ingressos com botões de quantidade. */
export function createTicketSelector(root, { tickets, maxTickets, onChange, canAdd }) {
  const fieldset = root.querySelector('[data-tickets]');
  const list = root.querySelector('[data-ticket-list]');
  const error = root.querySelector('[data-ticket-error]');
  let quantities = {};

  root.querySelector('[data-ticket-limit]').textContent =
    `Até ${maxTickets} ingressos por compra.`;

  function createRow(ticket) {
    // aria-disabled em vez de disabled: o botão não perde o foco ao chegar no limite.
    const remove = createElement('button', {
      text: '−',
      attributes: { type: 'button', 'aria-label': `Remover um ingresso ${ticket.name}` },
    });
    const add = createElement('button', {
      text: '+',
      attributes: { type: 'button', 'aria-label': `Adicionar um ingresso ${ticket.name}` },
    });
    const output = createElement('output', {
      attributes: { 'aria-label': `Quantidade de ${ticket.name}` },
    });

    remove.addEventListener('click', () => onChange(ticket.id, quantities[ticket.id] - 1));
    add.addEventListener('click', () => onChange(ticket.id, quantities[ticket.id] + 1));

    const item = createElement('li', { className: 'ticket' }, [
      createElement('div', {}, [
        createElement('p', { className: 'ticket__name', text: ticket.name }),
        createElement('p', { className: 'ticket__description', text: ticket.description }),
      ]),
      createElement('div', { className: 'ticket__buy' }, [
        createElement('span', { className: 'ticket__price', text: formatBRL(ticket.priceCents) }),
        createElement('div', { className: 'stepper' }, [remove, output, add]),
      ]),
    ]);

    return { ticket, item, remove, add, output };
  }

  const rows = tickets.map(createRow);
  list.replaceChildren(...rows.map((row) => row.item));

  return {
    render(state, { busy }) {
      quantities = Object.fromEntries(
        tickets.map((ticket) => [ticket.id, state.quantities[ticket.id] ?? 0]),
      );
      fieldset.disabled = busy;

      for (const { ticket, remove, add, output } of rows) {
        const quantity = String(quantities[ticket.id]);
        if (output.textContent !== quantity) output.textContent = quantity;
        remove.setAttribute('aria-disabled', String(quantities[ticket.id] === 0));
        add.setAttribute('aria-disabled', String(!canAdd()));
      }
      if (state.order.ticketCount > 0) error.textContent = '';
    },

    showError(message) {
      error.textContent = message;
    },

    focus() {
      rows[0].add.focus();
    },
  };
}

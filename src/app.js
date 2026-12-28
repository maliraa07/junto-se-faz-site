import { createCheckout, Phase } from './checkout/checkout.js';
import { createBuyerForm } from './ui/buyer-form.js';
import { getErrorMessage } from './ui/messages.js';
import { createOrderSummary } from './ui/order-summary.js';
import { createPaymentPanel } from './ui/payment-panel.js';
import { createSimulatorPanel } from './ui/simulator-panel.js';
import { createTicketSelector } from './ui/ticket-selector.js';

/**
 * Liga o controlador do checkout aos componentes da tela.
 * Recebe tudo por parâmetro para os testes usarem outra raiz e tempos curtos.
 */
export function startApp(root, { client, simulator, tickets, maxTickets, pollIntervalMs }) {
  const checkout = createCheckout({
    client,
    tickets,
    maxTickets,
    pollIntervalMs,
    initialQuantities: { [tickets[0].id]: 1 },
  });

  const form = root.querySelector('[data-checkout-form]');
  const formAlert = root.querySelector('[data-form-alert]');

  const ticketSelector = createTicketSelector(root, {
    tickets,
    maxTickets,
    onChange: checkout.changeQuantity,
    canAdd: checkout.canAddTicket,
  });
  const buyerForm = createBuyerForm(root);
  const orderSummary = createOrderSummary(root);
  const paymentPanel = createPaymentPanel(root, {
    onCancel: checkout.cancel,
    onRetry: checkout.backToForm,
    onRestart() {
      buyerForm.clear();
      checkout.reset();
    },
  });
  const simulatorPanel = createSimulatorPanel(root, {
    simulator,
    getPaymentId: () => checkout.getState().payment.id,
  });

  function renderFormAlert({ createError }) {
    formAlert.hidden = !createError;
    if (!createError) return;
    const { title, text } = getErrorMessage(createError);
    formAlert.querySelector('[data-form-alert-title]').textContent = title;
    formAlert.querySelector('[data-form-alert-text]').textContent = text;
  }

  function render(state) {
    const view = { busy: state.phase === Phase.CREATING };
    form.hidden = state.phase === Phase.PAYMENT;
    renderFormAlert(state);
    ticketSelector.render(state, view);
    buyerForm.render(view);
    orderSummary.render(state, view);
    paymentPanel.render(state);
    simulatorPanel.render(state, view);
  }

  /** Leva o foco ao que mudou, para quem usa teclado ou leitor de tela. */
  function moveFocus(previous, state) {
    if (state.payment && state.payment.status !== previous.payment?.status) {
      paymentPanel.focus();
    } else if (previous.payment && !state.payment) {
      ticketSelector.focus();
    } else if (state.createError && !previous.createError) {
      formAlert.focus();
    }
  }

  let previous = checkout.getState();
  render(previous);
  checkout.subscribe((state) => {
    render(state);
    moveFocus(previous, state);
    previous = state;
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const hasTickets = checkout.getState().order.ticketCount > 0;
    const buyerIsValid = buyerForm.validate();
    ticketSelector.showError(hasTickets ? '' : 'Escolha pelo menos um ingresso.');

    if (!hasTickets) ticketSelector.focus();
    else if (!buyerIsValid) buyerForm.focusFirstError();
    else checkout.pay(buyerForm.getValues());
  });

  return checkout;
}

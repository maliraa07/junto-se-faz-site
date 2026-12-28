import {
  buildOrder,
  countTickets,
  createOrderReference,
  describeOrder,
  setQuantity,
} from '../domain/order.js';
import { isFinalStatus } from '../domain/payment-status.js';

/** Etapas do checkout. O resultado do pagamento fica em state.payment.status. */
export const Phase = Object.freeze({
  EDITING: 'editing',
  CREATING: 'creating',
  PAYMENT: 'payment',
});

/**
 * Controla o fluxo do checkout, sem acesso ao DOM.
 *
 * A interface chama as ações e redesenha a tela a cada mudança de estado.
 * O status do pagamento só muda com uma resposta do gateway: nenhuma ação
 * daqui marca um pagamento como aprovado por conta própria.
 */
export function createCheckout({
  client,
  tickets,
  maxTickets,
  pollIntervalMs,
  initialQuantities = {},
}) {
  const listeners = new Set();
  let reference = null;
  let pollTimer = null;
  /** Muda a cada parada; respostas de consultas antigas são descartadas. */
  let pollRun = 0;

  let state = createInitialState();

  function createInitialState() {
    return {
      phase: Phase.EDITING,
      quantities: { ...initialQuantities },
      order: buildOrder(tickets, initialQuantities),
      payment: null,
      /** Código do erro ao criar o pagamento. */
      createError: null,
      cancelling: false,
      cancelFailed: false,
      /** A última consulta de status falhou; a próxima tentará de novo. */
      pollFailed: false,
    };
  }

  function update(changes) {
    state = { ...state, ...changes };
    for (const listener of listeners) listener(state);
  }

  function stopPolling() {
    pollRun += 1;
    clearTimeout(pollTimer);
  }

  function startPolling() {
    stopPolling();
    const run = pollRun;

    async function poll() {
      try {
        const latest = await client.getPayment(state.payment.id);
        if (run !== pollRun) return;
        // A consulta não devolve o código Pix, então ele é mantido.
        update({
          payment: { ...state.payment, status: latest.status },
          pollFailed: false,
        });
      } catch {
        if (run !== pollRun) return;
        update({ pollFailed: true });
      }

      if (!isFinalStatus(state.payment.status)) {
        pollTimer = setTimeout(poll, pollIntervalMs);
      }
    }

    pollTimer = setTimeout(poll, pollIntervalMs);
  }

  return {
    getState: () => state,

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    changeQuantity(ticketId, quantity) {
      if (state.phase !== Phase.EDITING) return;
      const quantities = setQuantity(state.quantities, ticketId, quantity, maxTickets);
      reference = null; // pedido diferente, referência diferente
      update({ quantities, order: buildOrder(tickets, quantities) });
    },

    canAddTicket: () => countTickets(state.quantities) < maxTickets,

    /** Cria o Pix. Um segundo clique durante o envio é ignorado. */
    async pay({ name, email }) {
      if (state.phase !== Phase.EDITING || state.order.ticketCount === 0) return;

      // Ao repetir depois de um erro, a mesma referência é reaproveitada: ela permite
      // reconhecer o pedido caso a primeira tentativa tenha chegado ao gateway.
      reference ??= createOrderReference();
      update({ phase: Phase.CREATING, createError: null });

      try {
        const payment = await client.createPixPayment({
          amountCents: state.order.totalCents,
          reference,
          description: describeOrder(state.order),
          name: name.trim(),
          email: email.trim(),
        });
        reference = null;
        update({
          phase: Phase.PAYMENT,
          payment,
          pollFailed: false,
          cancelFailed: false,
        });
        if (!isFinalStatus(payment.status)) startPolling();
      } catch (error) {
        update({ phase: Phase.EDITING, createError: error.code ?? 'unexpected' });
      }
    },

    async cancel() {
      const canCancel =
        state.phase === Phase.PAYMENT && !state.cancelling && !isFinalStatus(state.payment.status);
      if (!canCancel) return;

      stopPolling();
      update({ cancelling: true, cancelFailed: false });

      try {
        const { status } = await client.cancelPayment(state.payment.id);
        update({ cancelling: false, payment: { ...state.payment, status } });
      } catch {
        update({ cancelling: false, cancelFailed: true });
      }
      if (!isFinalStatus(state.payment.status)) startPolling();
    },

    /** Volta ao formulário mantendo os ingressos escolhidos. */
    backToForm() {
      stopPolling();
      update({ phase: Phase.EDITING, payment: null, createError: null });
    },

    /** Recomeça com um pedido novo. */
    reset() {
      stopPolling();
      reference = null;
      update(createInitialState());
    },

    /** Interrompe as consultas, para quando a tela deixa de existir. */
    destroy() {
      stopPolling();
      listeners.clear();
    },
  };
}

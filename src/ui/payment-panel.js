import { formatBRL } from '../domain/money.js';
import { describeOrder } from '../domain/order.js';
import { PaymentStatus } from '../domain/payment-status.js';
import { STATUS_MESSAGES } from './messages.js';

/** Tela do pagamento: código Pix enquanto pendente e, depois, o resultado. */
export function createPaymentPanel(root, { onCancel, onRetry, onRestart }) {
  const panel = root.querySelector('[data-payment]');
  const find = (name) => panel.querySelector(`[data-${name}]`);

  const title = find('payment-title');
  const pending = find('payment-pending');
  const pixCode = find('pix-code');
  const copyFeedback = find('copy-feedback');
  const waiting = find('waiting');
  const cancelButton = find('cancel');
  const retryButton = find('retry');
  const restartButton = find('restart');

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(pixCode.value);
      copyFeedback.textContent = 'Código copiado.';
    } catch {
      // Sem permissão ou fora de HTTPS: deixa o código selecionado para copiar à mão.
      pixCode.focus();
      pixCode.select();
      copyFeedback.textContent = 'Não deu para copiar. O código está selecionado: copie manualmente.';
    }
  }

  find('copy').addEventListener('click', copyCode);
  cancelButton.addEventListener('click', onCancel);
  retryButton.addEventListener('click', onRetry);
  restartButton.addEventListener('click', onRestart);

  return {
    render({ payment, order, cancelling, cancelFailed, pollFailed }) {
      panel.hidden = !payment;
      if (!payment) {
        copyFeedback.textContent = '';
        return;
      }

      const isPending = payment.status === PaymentStatus.PENDING;
      const isApproved = payment.status === PaymentStatus.APPROVED;
      const message = STATUS_MESSAGES[payment.status];

      panel.dataset.status = payment.status;
      find('payment-text').textContent = message.text;
      title.textContent = message.title;
      find('payment-order').textContent = describeOrder(order);
      find('payment-total').textContent = formatBRL(order.totalCents);
      find('payment-id').textContent = payment.id;

      pending.hidden = !isPending;
      pixCode.value = payment.pixCode ?? '';
      const waitingText = pollFailed
        ? 'Sem resposta do gateway. Tentando de novo…'
        : 'Aguardando a confirmação do pagamento…';
      // Só altera quando muda, para o leitor de tela não repetir a cada consulta.
      if (waiting.textContent !== waitingText) waiting.textContent = waitingText;

      find('cancel-error').hidden = !cancelFailed || !isPending;
      cancelButton.hidden = !isPending;
      cancelButton.setAttribute('aria-disabled', String(cancelling));
      cancelButton.textContent = cancelling ? 'Cancelando…' : 'Cancelar pagamento';
      retryButton.hidden = isPending || isApproved;
      restartButton.hidden = !isApproved;
    },

    focus() {
      title.focus();
    },
  };
}

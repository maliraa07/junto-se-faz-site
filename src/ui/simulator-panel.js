import { PaymentStatus } from '../domain/payment-status.js';

/**
 * Painel de simulação: controla o mock, e não a tela. O checkout só descobre
 * o resultado na consulta seguinte, como aconteceria com um banco de verdade.
 */
export function createSimulatorPanel(root, { simulator, getPaymentId }) {
  const panel = root.querySelector('[data-simulator]');
  const createOptions = panel.querySelector('[data-simulator-create]');
  const pendingOptions = panel.querySelector('[data-simulator-pending]');
  const feedback = panel.querySelector('[data-simulator-feedback]');

  createOptions.addEventListener('change', (event) => {
    simulator.setCreateScenario(event.target.value);
  });

  for (const button of pendingOptions.querySelectorAll('[data-simulate]')) {
    button.addEventListener('click', () => {
      feedback.textContent = 'Enviado. A tela muda na próxima consulta ao gateway.';
      simulator[button.dataset.simulate](getPaymentId());
    });
  }

  return {
    render({ payment }, { busy }) {
      const isPending = payment?.status === PaymentStatus.PENDING;

      panel.hidden = Boolean(payment) && !isPending;
      createOptions.hidden = Boolean(payment);
      createOptions.disabled = busy;
      pendingOptions.hidden = !isPending;
      if (!isPending) feedback.textContent = '';
    },
  };
}

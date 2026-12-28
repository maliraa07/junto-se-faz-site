import { PaymentStatus } from '../domain/payment-status.js';
import { GatewayErrorCode } from '../gateway/juntos-se-faz-client.js';

/** Textos de cada status do pagamento. */
export const STATUS_MESSAGES = Object.freeze({
  [PaymentStatus.PENDING]: {
    title: 'Pix gerado, aguardando pagamento',
    text: 'Numa compra real, você pagaria este código no aplicativo do banco. Aqui, escolha o resultado no painel de simulação abaixo.',
  },
  [PaymentStatus.APPROVED]: {
    title: 'Pagamento aprovado na simulação',
    text: 'Numa compra real, seus ingressos chegariam por e-mail. Aqui nada foi cobrado e nenhum ingresso foi emitido.',
  },
  [PaymentStatus.DECLINED]: {
    title: 'Pagamento recusado',
    text: 'O banco não autorizou o pagamento. Seu pedido e seus dados continuam preenchidos para uma nova tentativa.',
  },
  [PaymentStatus.FAILED]: {
    title: 'O pagamento falhou',
    text: 'O gateway não conseguiu processar o pagamento. Seu pedido e seus dados continuam preenchidos para uma nova tentativa.',
  },
  [PaymentStatus.CANCELLED]: {
    title: 'Pagamento cancelado',
    text: 'Você cancelou este Pix, e o código não vale mais. Seu pedido continua preenchido, se quiser voltar.',
  },
  [PaymentStatus.EXPIRED]: {
    title: 'O Pix expirou',
    text: 'O prazo para pagar terminou. Gere um novo código para continuar.',
  },
});

const DEFAULT_ERROR = {
  title: 'Não foi possível gerar o Pix.',
  text: 'Ocorreu um erro inesperado. Tente de novo em instantes.',
};

const ERROR_MESSAGES = Object.freeze({
  [GatewayErrorCode.NETWORK]: {
    title: 'Sem conexão com o gateway.',
    text: 'Verifique sua internet e tente de novo. Seus dados continuam preenchidos.',
  },
  [GatewayErrorCode.TIMEOUT]: {
    title: 'O gateway demorou demais para responder.',
    text: 'Tente de novo. Seus dados continuam preenchidos.',
  },
  [GatewayErrorCode.UNAVAILABLE]: {
    title: 'O gateway está fora do ar.',
    text: 'Aguarde alguns minutos e tente de novo. Seus dados continuam preenchidos.',
  },
  [GatewayErrorCode.RATE_LIMITED]: {
    title: 'Muitas tentativas seguidas.',
    text: 'Aguarde um minuto antes de tentar de novo.',
  },
  [GatewayErrorCode.INVALID_AMOUNT]: {
    title: 'O gateway recusou o valor do pedido.',
    text: 'Confira os ingressos escolhidos e tente de novo.',
  },
});

export function getErrorMessage(code) {
  return ERROR_MESSAGES[code] ?? DEFAULT_ERROR;
}

/**
 * Parâmetros públicos da aplicação.
 *
 * Tudo aqui roda no navegador e pode ser lido por qualquer pessoa.
 * Nunca coloque neste arquivo token, senha ou chave privada do gateway.
 */
export const config = Object.freeze({
  gateway: Object.freeze({
    name: 'Juntos Se Faz',
    environment: 'staging',
    /** Tempo máximo de espera por uma resposta do gateway. */
    timeoutMs: 8000,
    /** Intervalo entre consultas de status enquanto o pagamento está pendente. */
    pollIntervalMs: 3000,
  }),
  purchase: Object.freeze({
    maxTicketsPerOrder: 4,
  }),
});

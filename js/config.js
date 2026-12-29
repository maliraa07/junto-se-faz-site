// Configuração pública da loja. Não guarda token nem senha.
export const config = {
  storeName: "Nexo Informática",
  paymentMode: "mock", // único modo seguro neste desafio
  gateway: {
    name: "Juntos Se Faz",
    docsUrl: "https://www.juntosefaz.com.br/gateway/docs",
    accountUrl: "https://www.juntosefaz.com.br/gateway/conta",
    apiBaseUrl: "https://www.juntosefaz.com.br/gateway/api/v1",
  },
  mockDelayMs: 900, // simula o tempo de espera de uma chamada
  pixExpiresInSeconds: 15 * 60, // o Pix de demonstração vale 15 minutos
};

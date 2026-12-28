export const config = {
  storeName: "Nexo Informática",
  paymentMode: "mock",
  gateway: {
    name: "Juntos Se Faz",
    docsUrl: "https://www.juntosefaz.com.br/gateway/docs",
    accountUrl: "https://www.juntosefaz.com.br/gateway/conta",
    apiBaseUrl: "https://www.juntosefaz.com.br/gateway/api/v1",
  },
  mockDelayMs: 900,
  pixExpiresInSeconds: 15 * 60,
};

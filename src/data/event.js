/**
 * Catálogo do evento (fictício). Os preços ficam em centavos, como inteiros,
 * para evitar erros de arredondamento com números decimais.
 */
export const event = Object.freeze({
  id: 'primeira-peca-2027-02',
  name: 'Primeira Peça',
  tickets: Object.freeze([
    Object.freeze({
      id: 'oficina',
      name: 'Oficina',
      description: 'Aula de 4 horas, argila e ferramentas inclusas.',
      priceCents: 18000,
    }),
    Object.freeze({
      id: 'oficina-queima',
      name: 'Oficina + queima',
      description:
        'Tudo da oficina, mais esmaltação e queima da sua peça. Retirada em 15 dias.',
      priceCents: 26000,
    }),
  ]),
});

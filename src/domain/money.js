const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

/** Formata centavos como moeda brasileira. Ex.: 18000 -> "R$ 180,00". */
export function formatBRL(cents) {
  return brlFormatter.format(cents / 100);
}

/**
 * Converte centavos para o valor decimal que a API do gateway espera.
 * Ex.: 3990 -> 39.9
 */
export function centsToAmount(cents) {
  return Math.round(cents) / 100;
}

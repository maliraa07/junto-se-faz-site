/** Remove tudo que não for dígito. */
export function onlyDigits(value) {
  return String(value ?? '').replace(/\D/g, '');
}

/** Formata progressivamente um CPF: 000.000.000-00. */
export function formatCpf(value) {
  const digits = onlyDigits(value).slice(0, 11);

  let formatted = digits.slice(0, 3);
  if (digits.length > 3) formatted += `.${digits.slice(3, 6)}`;
  if (digits.length > 6) formatted += `.${digits.slice(6, 9)}`;
  if (digits.length > 9) formatted += `-${digits.slice(9, 11)}`;
  return formatted;
}

/** Formata progressivamente um telefone com DDD: (11) 91234-5678 ou (11) 3123-4567. */
export function formatPhone(value) {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;

  const areaCode = digits.slice(0, 2);
  const number = digits.slice(2);
  if (number.length <= 4) return `(${areaCode}) ${number}`;

  const prefixLength = number.length === 9 ? 5 : 4;
  return `(${areaCode}) ${number.slice(0, prefixLength)}-${number.slice(prefixLength)}`;
}

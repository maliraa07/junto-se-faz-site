/**
 * Cria um elemento. O texto entra sempre por textContent, nunca como HTML,
 * para que nenhum dado digitado seja interpretado como marcação.
 */
export function createElement(tag, { className, text, attributes = {} } = {}, children = []) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.append(...children);
  return element;
}

/**
 * Aplica uma máscara ao campo sem tirar o cursor do lugar: conta os dígitos
 * antes do cursor e o reposiciona depois do mesmo dígito.
 */
export function applyMask(input, format) {
  const caret = input.selectionStart ?? input.value.length;
  const caretAtEnd = caret === input.value.length;
  const digitsBefore = input.value.slice(0, caret).replace(/\D/g, '').length;
  const formatted = format(input.value);

  if (formatted === input.value) return;
  input.value = formatted;
  if (caretAtEnd) return;

  let position = 0;
  for (let seen = 0; position < formatted.length && seen < digitsBefore; position += 1) {
    if (/\d/.test(formatted[position])) seen += 1;
  }
  input.setSelectionRange(position, position);
}

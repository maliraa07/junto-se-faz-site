// Desenhos dos produtos. Cada item do catálogo aponta para um motif.
const paths = {
  keyboard:
    '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9 14h6"/>',
  mouse:
    '<rect x="7" y="3" width="10" height="18" rx="5"/><path d="M12 7v3"/>',
  headset:
    '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2" y="13" width="4" height="7" rx="1.5"/><rect x="18" y="13" width="4" height="7" rx="1.5"/>',
  ssd:
    '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h8M8 13h5"/><path d="M8 19v2M16 19v2"/>',
  webcam:
    '<circle cx="12" cy="10" r="6"/><circle cx="12" cy="10" r="2"/><path d="M8 20h8M12 16v4"/>',
  monitor:
    '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  hub:
    '<rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 12h.01M11 12h.01M15 12h.01M19 12h.01"/>',
  stand:
    '<rect x="4" y="4" width="16" height="10" rx="1.5"/><path d="M8 20h8M12 14v6"/>',
};

// Monta o ícone grande do card e da página de produto.
export function productArt(motif) {
  const content = paths[motif] ?? paths.keyboard;
  return `
    <span class="product-icon-wrap">
      <svg class="product-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        ${content}
      </svg>
    </span>
  `;
}

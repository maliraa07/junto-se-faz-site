// Texto único de frete usado em todos os produtos.
export const SHIPPING_LABEL = "Frete grátis no Sul e Sudeste";

// Catálogo estático da loja. Não há banco de dados.
export const products = [
  {
    id: "teclado-k75",
    name: "Teclado mecânico Nexo K75 ABNT2 switch marrom",
    category: "Periféricos",
    price: 349.9,
    oldPrice: 429.9,
    rating: 4.8,
    sold: 312,
    shipping: SHIPPING_LABEL,
    badge: "Mais vendido",
    summary: "Upgrade de digitação com switch marrom e layout ABNT2.",
    description:
      "O upgrade certo para quem escreve e joga no mesmo setup. Teclado 75% com switch marrom, keycaps PBT, USB-C e layout ABNT2. Acompanha cabo trançado e extrator de keycaps.",
    includes: ["Layout ABNT2", "Switch marrom", "Keycaps PBT", "Cabo USB-C"],
    motif: "keyboard",
  },
  {
    id: "mouse-pulse",
    name: "Mouse sem fio Pulse 16000 DPI silencioso",
    category: "Periféricos",
    price: 189.9,
    oldPrice: 229.9,
    rating: 4.7,
    sold: 540,
    shipping: SHIPPING_LABEL,
    badge: "Oferta",
    summary: "Mais liberdade na mesa, com precisão e clique silencioso.",
    description:
      "Upgrade sem fio para trabalho e estudo. Sensor de 16.000 DPI, clique silencioso, receptor USB e Bluetooth. A bateria rende até 70 horas de uso contínuo.",
    includes: ["Sem fio + Bluetooth", "16.000 DPI", "Clique silencioso", "Receptor USB"],
    motif: "mouse",
  },
  {
    id: "headset-h1",
    name: "Headset Studio H1 com microfone removível",
    category: "Áudio",
    price: 279,
    oldPrice: 329,
    rating: 4.6,
    sold: 188,
    shipping: SHIPPING_LABEL,
    badge: "",
    summary: "Calls e aulas mais nítidas, com microfone removível.",
    description:
      "Upgrade de áudio para call, aula e jogo casual. Espuma viscoelástica, microfone removível e cabo P2/USB. Isolamento confortável para home office, sem exagero de grave.",
    includes: ["Microfone removível", "Espuma viscoelástica", "Cabo P2 e USB", "Estojo incluso"],
    motif: "headset",
  },
  {
    id: "ssd-1tb",
    name: "SSD NVMe 1 TB PCIe 4.0 leitura 5000 MB/s",
    category: "Hardware",
    price: 429.9,
    oldPrice: 519.9,
    rating: 4.9,
    sold: 721,
    shipping: SHIPPING_LABEL,
    badge: "Oferta",
    summary: "O upgrade que tira a lentidão do notebook ou desktop.",
    description:
      "Mais espaço e inicialização rápida com SSD NVMe PCIe 4.0 de 1 TB. Compatível com a maioria dos notebooks e placas-mãe atuais. Acompanha parafuso de fixação.",
    includes: ["1 TB NVMe", "PCIe 4.0", "Leitura até 5000 MB/s", "Parafuso incluso"],
    motif: "ssd",
  },
  {
    id: "webcam-fullhd",
    name: "Webcam Full HD 1080p com microfone embutido",
    category: "Periféricos",
    price: 159.9,
    oldPrice: 199.9,
    rating: 4.5,
    sold: 264,
    shipping: SHIPPING_LABEL,
    badge: "",
    summary: "Imagem nítida para aula, call e live.",
    description:
      "Upgrade de presença nas reuniões. Webcam Full HD com foco automático, microfone embutido e clipe para monitor ou notebook.",
    includes: ["1080p", "Foco automático", "Microfone", "Clipe universal"],
    motif: "webcam",
  },
  {
    id: "monitor-24",
    name: "Monitor 24 polegadas IPS Full HD 75 Hz",
    category: "Hardware",
    price: 799,
    oldPrice: 949,
    rating: 4.8,
    sold: 97,
    shipping: SHIPPING_LABEL,
    badge: "Mais vendido",
    summary: "Mais tela e mais conforto para trabalho e estudo.",
    description:
      "Upgrade visual com painel IPS 24\" Full HD, 75 Hz, bordas finas e entradas HDMI e VGA. Ideal para planilhas, estudo e uso doméstico.",
    includes: ["Painel IPS", "Full HD", "75 Hz", "HDMI e VGA"],
    motif: "monitor",
  },
  {
    id: "hub-usbc",
    name: "Hub USB-C 6 em 1 HDMI USB 3.0 leitor SD",
    category: "Acessórios",
    price: 129.9,
    oldPrice: 169.9,
    rating: 4.4,
    sold: 403,
    shipping: SHIPPING_LABEL,
    badge: "Oferta",
    summary: "Mais portas para o notebook que já não acompanha.",
    description:
      "Upgrade de conexão com HDMI, duas USB 3.0, leitor SD/microSD e passagem de carga. Ideal para notebook ultrafino.",
    includes: ["HDMI", "USB 3.0", "Leitor SD", "Carga USB-C"],
    motif: "hub",
  },
  {
    id: "suporte-notebook",
    name: "Suporte de notebook em alumínio ajustável",
    category: "Acessórios",
    price: 89.9,
    oldPrice: 119.9,
    rating: 4.6,
    sold: 356,
    shipping: SHIPPING_LABEL,
    badge: "",
    summary: "Postura melhor e notebook mais ventilado.",
    description:
      "Upgrade de ergonomia em alumínio, com 6 níveis de altura, base antiderrapante e espaço para o notebook ventilar melhor.",
    includes: ["Alumínio", "6 níveis", "Antiderrapante", "Dobrável"],
    motif: "stand",
  },
];

// Monta a lista de filtros a partir das categorias do catálogo.
export const categories = ["Todos", ...new Set(products.map((product) => product.category))];

// Busca um produto pelo id da URL. Se não existir, devolve null.
export function getProductById(id) {
  return products.find((product) => product.id === id) ?? null;
}

// Formata o preço no padrão brasileiro, como R$ 349,90.
export function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

// Monta o texto de parcelamento em 10 vezes sem juros.
export function installmentLabel(price) {
  return `em 10x ${formatCurrency(price / 10)} sem juros`;
}

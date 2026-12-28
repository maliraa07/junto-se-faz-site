export const products = [
  {
    id: "teclado-k75",
    name: "Teclado mecânico Nexo K75 ABNT2 switch marrom",
    category: "Periféricos",
    price: 349.9,
    oldPrice: 429.9,
    rating: 4.8,
    sold: 312,
    shipping: "Frete grátis",
    badge: "Mais vendido",
    summary: "Teclado mecânico compacto, switch marrom e layout ABNT2.",
    description:
      "Teclado mecânico 75% para quem escreve e joga no mesmo setup. Switch marrom, keycaps PBT, conexão USB-C e layout ABNT2. Acompanha cabo trançado e extrator de keycaps.",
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
    shipping: "Frete grátis",
    badge: "Oferta",
    summary: "Mouse sem fio leve, sensor preciso e bateria de longa duração.",
    description:
      "Mouse sem fio para trabalho e estudo. Sensor de 16.000 DPI, clique silencioso, receptor USB e Bluetooth. A bateria rende até 70 horas de uso contínuo.",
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
    shipping: "Frete grátis",
    badge: "",
    summary: "Headset com microfone removível e som equilibrado.",
    description:
      "Headset over-ear para call, aula e jogo casual. Espuma viscoelástica, microfone removível e cabo P2/USB. Isolamento suficiente para home office sem exagero de grave.",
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
    shipping: "Frete grátis",
    badge: "Oferta",
    summary: "SSD interno rápido para upgrade de notebook ou desktop.",
    description:
      "SSD NVMe PCIe 4.0 de 1 TB para quem precisa de mais espaço e inicialização rápida. Compatível com a maioria dos notebooks e placas-mãe atuais. Acompanha parafuso de fixação.",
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
    shipping: "Frete grátis",
    badge: "",
    summary: "Webcam para aula, call e live com imagem nítida.",
    description:
      "Webcam Full HD com foco automático, microfone embutido e clipe para monitor ou notebook. Indicada para reuniões e aulas online.",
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
    shipping: "Frete grátis",
    badge: "Mais vendido",
    summary: "Monitor IPS para trabalho, estudo e uso diário.",
    description:
      "Monitor 24\" IPS Full HD com 75 Hz, bordas finas e entradas HDMI e VGA. Bom para planilhas, estudo e uso doméstico.",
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
    shipping: "Frete grátis",
    badge: "Oferta",
    summary: "Hub compacto para notebook com poucas portas.",
    description:
      "Hub USB-C com HDMI, duas USB 3.0, leitor SD/microSD e passagem de carga. Ideal para notebook ultrafino.",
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
    shipping: "Frete grátis",
    badge: "",
    summary: "Suporte ventilado para melhorar a postura no setup.",
    description:
      "Suporte de alumínio com 6 níveis de altura, base antiderrapante e espaço para o notebook ventilar melhor.",
    includes: ["Alumínio", "6 níveis", "Antiderrapante", "Dobrável"],
    motif: "stand",
  },
];

export const categories = ["Todos", ...new Set(products.map((product) => product.category))];

export function getProductById(id) {
  return products.find((product) => product.id === id) ?? null;
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function installmentLabel(price) {
  return `em 10x ${formatCurrency(price / 10)} sem juros`;
}

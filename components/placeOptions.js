export const cities = [
  "Barbalha",
  "Caririaçu",
  "Crato",
  "Farias Brito",
  "Jardim",
  "Juazeiro do Norte",
  "Missão Velha",
  "Nova Olinda",
  "Santana do Cariri",
];
export const categories = {
  cultura: "Cultura",
  fe: "Fé",
  natureza: "Natureza",
  comida: "Comida",
};
export const prices = [
  "Gratuito",
  "Até R$ 30",
  "De R$ 31 a R$ 80",
  "Acima de R$ 80",
];
// O crédito completo, com o aviso de adaptação, fica na página do lugar.
export function photoAuthor(credit) {
  return credit.replace(/ \(redimensionada[^)]*\)$/, "");
}
// A imagem montada sai em PNG, pesada para aplicativos de mensagem. O otimizador
// do Next.js a entrega comprimida e com 750 × 394, que basta para o cartão. Sem foto, vale a prévia geral do projeto.
export function getPreviewImage(type, item, origin) {
  if (!origin) return undefined;
  if (!item?.photos?.length) return origin + "/previa.jpg";
  const path = `/api/v1/${type}/${item.slug}/preview`;
  return `${origin}/_next/image?url=${encodeURIComponent(path)}&w=750&q=75`;
}
export const focusOptions = [
  { value: "", label: "Centro" },
  { value: "top", label: "Parte de cima" },
  { value: "bottom", label: "Parte de baixo" },
  { value: "left", label: "Lado esquerdo" },
  { value: "right", label: "Lado direito" },
];
export const serviceFormats = {
  mesa: "À mesa",
  self_service: "Self-service",
  rodizio: "Rodízio",
  balcao: "Balcão",
};
export const weekdays = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];
export const fieldLabels = {
  summary: "resumo",
  address: "endereço",
  location: "lugar publicado ou endereço",
  source: "fonte",
  verified_at: "data de verificação",
  opening_hours: "horário",
  price: "preço",
  contact: "contato",
  accessibility: "acessibilidade",
  photos: "fotos",
};
export function toOptions(labels, emptyLabel) {
  return [
    { value: "", label: emptyLabel },
    ...Object.entries(labels).map(([value, label]) => ({ value, label })),
  ];
}
export function cityOptions(emptyLabel) {
  return toOptions(
    Object.fromEntries(cities.map((city) => [city, city])),
    emptyLabel,
  );
}
export function priceOptions(emptyLabel) {
  return toOptions({ ...prices }, emptyLabel);
}
export function getEntrance(event) {
  return (
    prices[event.price_level] ?? event.price_note ?? "Entrada não informada"
  );
}

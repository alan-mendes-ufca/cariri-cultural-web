// Lugares e eventos fictícios para ver as telas em desenvolvimento.
// Rodar de novo só atualiza as datas dos eventos.
// Só importa por caminho relativo, porque roda direto no Node, fora do Next.js.
import database from "../database.js";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const everyDay = [0, 1, 2, 3, 4, 5, 6];

const minimum = {
  city: "Crato",
  summary: "Dado fictício, só para testar as telas",
  address: "Rua Fictícia, 1, Centro",
  source: "Dado fictício",
  verified_at: new Date().toISOString().slice(0, 10),
};

const places = [
  {
    ...minimum,
    slug: "ficticio-completo",
    name: "[Fictício] Restaurante completo",
    category: "comida",
    description: "Tem todos os campos preenchidos.",
    latitude: -7.2342,
    longitude: -39.4097,
    phone: "(88) 0000-0000",
    website: "https://example.com",
    opening_hours: everyDay.flatMap((weekday) => [
      { weekday, opens: "11:00", closes: "15:00" },
      { weekday, opens: "18:00", closes: "22:00" },
    ]),
    opening_note: "Fecha em feriados",
    price_level: 1,
    price_note: "Prato feito R$ 20",
    service_format: "mesa",
    menu_url: "https://example.com/cardapio",
    rules: "Aceita animais na área externa",
    accessibility: "Rampa na entrada e banheiro adaptado",
    safety: "Saída de emergência sinalizada",
    keywords: ["fictício", "baião"],
  },
  {
    ...minimum,
    slug: "ficticio-minimo",
    name: "[Fictício] Só o mínimo",
    category: "fe",
  },
  {
    ...minimum,
    slug: "ficticio-nome-longo",
    name: "[Fictício] Associação Comunitária dos Mestres e Mestras da Cultura Tradicional Popular do Sítio Bem Comprido",
    category: "cultura",
    city: "Juazeiro do Norte",
  },
  {
    ...minimum,
    slug: "ficticio-fechado",
    name: "[Fictício] Museu fechado",
    category: "cultura",
    closed_note: "Fechado para reforma, sem data para reabrir",
  },
  {
    ...minimum,
    slug: "ficticio-madrugada",
    name: "[Fictício] Bar da madrugada",
    category: "comida",
    opening_hours: everyDay.map((weekday) => ({
      weekday,
      opens: "18:00",
      closes: "02:00",
    })),
    price_level: 2,
  },
];

const events = [
  {
    slug: "ficticio-hoje",
    title: "[Fictício] Hoje, sem término informado",
    starts_at: new Date(),
    ends_at: null,
  },
  {
    slug: "ficticio-varios-dias",
    title: "[Fictício] Exposição de vários dias",
    starts_at: new Date(Date.now() - 2 * DAY),
    ends_at: new Date(Date.now() + 5 * DAY),
  },
  {
    slug: "ficticio-encerrado",
    title: "[Fictício] Já aconteceu",
    starts_at: new Date(Date.now() - 3 * DAY),
    ends_at: new Date(Date.now() - 3 * DAY + 2 * HOUR),
  },
];

async function seed() {
  const isLocal = ["localhost", "127.0.0.1"].includes(
    process.env.POSTGRES_HOST,
  );

  if (process.env.NODE_ENV === "production" || !isLocal) {
    throw new Error("Dados fictícios só entram em um banco local.");
  }

  for (const place of places) {
    await insertPlace(place);
  }

  for (const event of events) {
    await upsertEvent(event);
  }

  console.log(`${places.length} lugares e ${events.length} eventos fictícios.`);
}

async function insertPlace(place) {
  await database.query({
    text: `
      INSERT INTO
        places (
          slug, name, category, city, summary, address, source, verified_at,
          description, latitude, longitude, phone, website, opening_hours,
          opening_note, closed_note, price_level, price_note, service_format,
          menu_url, rules, accessibility, safety, keywords, published_at
        )
      VALUES
        (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16,
          $17, $18, $19, $20, $21, $22, $23, $24, NOW()
        )
      ON CONFLICT (slug) DO NOTHING
    ;`,
    values: [
      place.slug,
      place.name,
      place.category,
      place.city,
      place.summary,
      place.address,
      place.source,
      place.verified_at,
      place.description,
      place.latitude,
      place.longitude,
      place.phone,
      place.website,
      place.opening_hours ? JSON.stringify(place.opening_hours) : null,
      place.opening_note,
      place.closed_note,
      place.price_level,
      place.price_note,
      place.service_format,
      place.menu_url,
      place.rules,
      place.accessibility,
      place.safety,
      place.keywords || [],
    ],
  });
}

async function upsertEvent(event) {
  await database.query({
    text: `
      INSERT INTO
        events (
          slug, title, starts_at, ends_at, city, summary, address, source,
          verified_at, published_at
        )
      VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
      ON CONFLICT (slug) DO UPDATE SET
        starts_at = EXCLUDED.starts_at,
        ends_at = EXCLUDED.ends_at
    ;`,
    values: [
      event.slug,
      event.title,
      event.starts_at,
      event.ends_at,
      minimum.city,
      minimum.summary,
      minimum.address,
      minimum.source,
      minimum.verified_at,
    ],
  });
}

seed().catch((error) => {
  console.error("Não foi possível criar os dados.", error.cause || error);
  process.exitCode = 1;
});

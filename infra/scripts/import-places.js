// Grava como rascunho os lugares de um arquivo. Quem já existe não é alterado,
// então dá para rodar de novo sem duplicar nem perder uma correção.
// Só importa por caminho relativo, porque roda direto no Node, fora do Next.js.
import { readFile } from "node:fs/promises";
import database from "../database.js";
import slug from "../../models/slug.js";

const DEFAULT_FILE = "infra/data/places.json";

async function importPlaces(file = DEFAULT_FILE) {
  const places = JSON.parse(await readFile(file, "utf8"));
  const skipped = [];
  let imported = 0;

  for (const place of places) {
    const placeSlug = place.slug || slug.generate(place.name);

    // Nome repetido em outra cidade é outro lugar, e não uma duplicata.
    const wasImported =
      (await insertDraft({ ...place, slug: placeSlug })) ||
      ((await isFromAnotherCity(placeSlug, place.city)) &&
        (await insertDraft({
          ...place,
          slug: `${placeSlug}-${slug.generate(place.city)}`,
        })));

    if (wasImported) {
      imported++;
    } else {
      skipped.push(place.name);
    }
  }

  console.log(
    `${imported} de ${places.length} lugares gravados como rascunho.`,
  );

  if (skipped.length > 0) {
    console.log(`Já existiam e não foram alterados: ${skipped.join("; ")}.`);
  }
}

async function isFromAnotherCity(placeSlug, city) {
  const results = await database.query({
    text: "SELECT city FROM places WHERE slug = $1;",
    values: [placeSlug],
  });

  return results.rows[0].city !== city;
}

async function insertDraft(place) {
  const results = await database.query({
    text: `
      INSERT INTO
        places (
          slug, name, category, city, summary, address, source, verified_at,
          description, latitude, longitude, phone, whatsapp, instagram, website,
          opening_hours, opening_note, closed_note, price_level, price_note,
          service_format, menu_url, rules, accessibility, safety, keywords,
          photos
        )
      VALUES
        (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16,
          $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27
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
      place.whatsapp,
      place.instagram,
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
      JSON.stringify(place.photos || []),
    ],
  });

  return results.rowCount > 0;
}

importPlaces(process.argv[2]).catch((error) => {
  console.error("Não foi possível importar os lugares.", error.cause || error);
  process.exitCode = 1;
});

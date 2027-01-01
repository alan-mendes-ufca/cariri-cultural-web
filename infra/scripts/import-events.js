// Grava como rascunho os eventos de um arquivo. Quem já existe não é alterado,
// então dá para rodar de novo sem duplicar nem perder uma correção.
// Só importa por caminho relativo, porque roda direto no Node, fora do Next.js.
import { readFile } from "node:fs/promises";
import database from "../database.js";
import slug from "../../models/slug.js";

const DEFAULT_FILE = "infra/data/events.json";

async function importEvents(file = DEFAULT_FILE) {
  const events = JSON.parse(await readFile(file, "utf8"));
  const skipped = [];

  for (const event of events) {
    const wasImported = await insertDraft(event);

    if (!wasImported) {
      skipped.push(event.title);
    }
  }

  console.log(
    `${events.length - skipped.length} de ${events.length} eventos gravados como rascunho.`,
  );

  if (skipped.length > 0) {
    console.log(`Já existiam e não foram alterados: ${skipped.join("; ")}.`);
  }
}

async function insertDraft(event) {
  const results = await database.query({
    text: `
      INSERT INTO
        events (
          slug, title, summary, city, starts_at, ends_at, address, price_level,
          price_note, description, link_url, photos, source, verified_at
        )
      VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      ON CONFLICT (slug) DO NOTHING
    ;`,
    values: [
      event.slug || slug.generate(event.title),
      event.title,
      event.summary,
      event.city,
      event.starts_at,
      event.ends_at,
      event.address,
      event.price_level,
      event.price_note,
      event.description,
      event.link_url,
      JSON.stringify(event.photos || []),
      event.source,
      event.verified_at,
    ],
  });

  return results.rowCount > 0;
}

importEvents(process.argv[2]).catch((error) => {
  console.error("Não foi possível importar os eventos.", error.cause || error);
  process.exitCode = 1;
});

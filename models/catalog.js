// O que lugares e eventos têm em comum: cidades, datas locais e publicação.
import slug from "models/slug.js";
import { ValidationError } from "infra/errors.js";

const CITIES = [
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

const DAYS_UNTIL_OUTDATED = 180;
const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

// America/Fortaleza é sempre UTC-3: não tem horário de verão.
const FORTALEZA_OFFSET_IN_MILLISECONDS = 3 * 60 * 60 * 1000;

const FIELD_LABELS = {
  summary: "resumo",
  address: "endereço",
  location: "lugar publicado ou endereço",
  source: "fonte",
  verified_at: "data de verificação",
};

// A data de Fortaleza, representada como se fosse meia-noite em UTC.
function getStartOfDayInFortaleza(date) {
  const localTime = date.getTime() - FORTALEZA_OFFSET_IN_MILLISECONDS;
  return Math.floor(localTime / DAY_IN_MILLISECONDS) * DAY_IN_MILLISECONDS;
}

function isOutdated({ verified_at }, now = new Date()) {
  if (!verified_at) {
    return false;
  }

  const daysSinceVerification =
    (getStartOfDayInFortaleza(now) - Date.parse(verified_at)) /
    DAY_IN_MILLISECONDS;

  return daysSinceVerification > DAYS_UNTIL_OUTDATED;
}

// Troca `published` por `published_at` e só deixa passar o que tem o mínimo.
// Vale também para o que já está publicado e perderia um dado obrigatório.
function applyPublication({ published, ...values }, getMissingRequiredFields) {
  let publishedAt = values.published_at || null;

  if (published === true) {
    publishedAt = publishedAt || new Date();
  }

  if (published === false) {
    publishedAt = null;
  }

  const missingFields = publishedAt ? getMissingRequiredFields(values) : [];

  if (missingFields.length > 0) {
    const labels = missingFields.map((field) => FIELD_LABELS[field]);

    throw new ValidationError({
      message: `Faltam dados para publicar: ${labels.join(", ")}.`,
      action: "Preencha os campos indicados e publique novamente.",
    });
  }

  return { ...values, published_at: publishedAt };
}

// Quem decide se o slug está livre é o índice único, e não uma consulta
// antes: assim, dois cadastros simultâneos também funcionam.
async function insertWithUniqueSlug(name, constraint, runInsertQuery) {
  const baseSlug = slug.generate(name);

  for (let attempt = 1; ; attempt++) {
    try {
      return await runInsertQuery(
        attempt === 1 ? baseSlug : `${baseSlug}-${attempt}`,
      );
    } catch (error) {
      if (error.cause?.constraint !== constraint) {
        throw error;
      }
    }
  }
}

const catalog = {
  getStartOfDayInFortaleza,
  isOutdated,
  applyPublication,
  insertWithUniqueSlug,
  CITIES,
  DAY_IN_MILLISECONDS,
  FORTALEZA_OFFSET_IN_MILLISECONDS,
};

export default catalog;

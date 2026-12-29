import database from "infra/database.js";
import catalog from "models/catalog.js";
import { NotFoundError, ValidationError } from "infra/errors.js";

const CATEGORIES = ["cultura", "fe", "natureza", "comida"];

const REQUIRED_FIELDS = ["summary", "address", "source", "verified_at"];

const MINUTE_IN_MILLISECONDS = 60 * 1000;
const { DAY_IN_MILLISECONDS, FORTALEZA_OFFSET_IN_MILLISECONDS } = catalog;

async function create(placeValues) {
  const values = prepareValues(placeValues);

  const newPlace = await catalog.insertWithUniqueSlug(
    values.name,
    "places_slug_key",
    (slug) => runInsertQuery(slug, values),
  );

  return injectCalculatedFields(newPlace);

  async function runInsertQuery(slug, values) {
    const results = await database.query({
      text: `
        INSERT INTO
          places (
            slug, name, category, city, summary, address, source, verified_at,
            description, latitude, longitude, phone, whatsapp, instagram,
            website, opening_hours, opening_note, closed_note, price_level,
            price_note, service_format, menu_url, rules, accessibility, safety,
            keywords, photos, published_at, updated_by
          )
        VALUES
          (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
            $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29
          )
        RETURNING
          *
      ;`,
      values: [slug, ...getColumnValues(values)],
    });

    return results.rows[0];
  }
}

async function update(slug, placeValues) {
  const currentPlace = await findOneBySlug(slug, { includeUnpublished: true });
  const values = prepareValues({ ...currentPlace, ...placeValues });

  const updatedPlace = await runUpdateQuery(slug, values);
  return injectCalculatedFields(updatedPlace);

  async function runUpdateQuery(slug, values) {
    const results = await database.query({
      text: `
        UPDATE
          places
        SET
          name = $2, category = $3, city = $4, summary = $5, address = $6,
          source = $7, verified_at = $8, description = $9, latitude = $10,
          longitude = $11, phone = $12, whatsapp = $13, instagram = $14,
          website = $15, opening_hours = $16, opening_note = $17,
          closed_note = $18, price_level = $19, price_note = $20,
          service_format = $21, menu_url = $22, rules = $23,
          accessibility = $24, safety = $25, keywords = $26, photos = $27,
          published_at = $28, updated_by = $29,
          updated_at = NOW()
        WHERE
          slug = $1
        RETURNING
          *
      ;`,
      values: [slug, ...getColumnValues(values)],
    });

    return results.rows[0];
  }
}

function prepareValues(placeValues) {
  const values = catalog.applyPublication(
    placeValues,
    getMissingRequiredFields,
  );

  if (
    ((values.latitude ?? null) === null) !==
    ((values.longitude ?? null) === null)
  ) {
    throw new ValidationError({
      message: "Latitude e longitude precisam ser informadas juntas.",
      action: "Preencha as duas ou deixe as duas vazias.",
    });
  }

  // Um lugar que deixa de ser de comida não fica com cardápio escondido.
  if (values.category !== "comida") {
    values.service_format = null;
    values.menu_url = null;
  }

  return values;
}

// Na ordem das colunas de `create` e `update`, depois do slug.
function getColumnValues(values) {
  return [
    values.name,
    values.category,
    values.city,
    values.summary,
    values.address,
    values.source,
    values.verified_at,
    values.description,
    values.latitude,
    values.longitude,
    values.phone,
    values.whatsapp,
    values.instagram,
    values.website,
    // O `pg` transformaria a lista em array do Postgres, e não em JSON.
    values.opening_hours?.length ? JSON.stringify(values.opening_hours) : null,
    values.opening_note,
    values.closed_note,
    values.price_level,
    values.price_note,
    values.service_format,
    values.menu_url,
    values.rules,
    values.accessibility,
    values.safety,
    values.keywords || [],
    JSON.stringify(values.photos || []),
    values.published_at,
    values.updated_by,
  ];
}

async function findOneBySlug(slug, { includeUnpublished = false } = {}) {
  const placeFound = await runSelectQuery(slug, includeUnpublished);
  return injectCalculatedFields(placeFound);

  async function runSelectQuery(slug, includeUnpublished) {
    const results = await database.query({
      text: `
        SELECT
          *
        FROM
          places
        WHERE
          slug = $1
          AND (published_at IS NOT NULL OR $2)
        LIMIT
          1
      ;`,
      values: [slug, includeUnpublished],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message: "Não encontramos este lugar.",
        action: "Confira o endereço ou volte para a lista de lugares.",
      });
    }

    return results.rows[0];
  }
}

async function search(filters = {}) {
  const placesFound = await runSelectQuery(filters);
  const places = placesFound.map((placeFound) =>
    injectCalculatedFields(placeFound),
  );

  if (filters.open_now) {
    return places.filter(({ open_status }) => open_status.status === "open");
  }

  return places;

  async function runSelectQuery({
    q,
    city,
    category,
    max_price,
    unpublished = false,
  }) {
    const results = await database.query({
      text: `
        SELECT
          *
        FROM
          places
        WHERE
          (published_at IS NULL) = $1
          AND unaccent(lower(
            concat_ws(' ', name, city, summary, array_to_string(keywords, ' '))
          )) LIKE ALL (
            ARRAY(SELECT unaccent(lower(word)) FROM unnest($2::text[]) AS word)
          )
          AND ($3::text IS NULL OR city = $3)
          AND ($4::text IS NULL OR category = $4)
          AND ($5::smallint IS NULL OR price_level <= $5)
        ORDER BY
          unaccent(lower(name)), slug
      ;`,
      values: [unpublished, getSearchPatterns(q), city, category, max_price],
    });

    return results.rows;
  }

  // "padre cicero" vira ["%padre%", "%cicero%"]
  function getSearchPatterns(q = "") {
    return q
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => `%${word.replace(/[\\%_]/g, "\\$&")}%`);
  }
}

function getOpenStatus(place, now = new Date()) {
  if (place.closed_note) {
    return { status: "closed", changes_at: null };
  }

  if (!place.opening_hours?.length) {
    return { status: "unknown", changes_at: null };
  }

  const periods = getPeriodsAround(place.opening_hours, now);
  const currentPeriod = periods.find(
    ({ start, end }) => start <= now && now < end,
  );

  if (currentPeriod) {
    return { status: "open", changes_at: new Date(currentPeriod.end) };
  }

  const nextPeriod = periods.find(({ start }) => start > now);
  return { status: "closed", changes_at: new Date(nextPeriod.start) };
}

// Transforma o horário semanal em períodos com data, de ontem (que pode ter
// passado da meia-noite) até o mesmo dia da semana que vem.
function getPeriodsAround(openingHours, now) {
  const today = catalog.getStartOfDayInFortaleza(now);
  const periods = [];

  for (let offset = -1; offset <= 8; offset++) {
    const localMidnight = today + offset * DAY_IN_MILLISECONDS;
    const weekday = new Date(localMidnight).getUTCDay();
    const midnight = localMidnight + FORTALEZA_OFFSET_IN_MILLISECONDS;

    for (const { opens, closes } of openingHours.filter(
      (item) => item.weekday === weekday,
    )) {
      const start = midnight + getMilliseconds(opens);
      const end = midnight + getMilliseconds(closes);

      periods.push({
        start,
        end: end <= start ? end + DAY_IN_MILLISECONDS : end,
      });
    }
  }

  return mergeTouchingPeriods(periods);

  function getMilliseconds(time) {
    const [hours, minutes] = time.split(":").map(Number);
    return (hours * 60 + minutes) * MINUTE_IN_MILLISECONDS;
  }
}

// Sem isto, um lugar 24 horas "fecharia" toda meia-noite.
function mergeTouchingPeriods(periods) {
  const merged = [];

  for (const period of periods.sort((a, b) => a.start - b.start)) {
    const previous = merged.at(-1);

    if (previous && period.start <= previous.end) {
      previous.end = Math.max(previous.end, period.end);
    } else {
      merged.push(period);
    }
  }

  return merged;
}

function getMissingFields(place) {
  const isFilled = {
    opening_hours: place.opening_hours?.length || place.closed_note,
    price: Number.isInteger(place.price_level) || place.price_note,
    contact: place.phone || place.whatsapp || place.instagram || place.website,
    accessibility: place.accessibility,
    photos: place.photos?.length,
  };

  return Object.keys(isFilled).filter((field) => !isFilled[field]);
}

function getMissingRequiredFields(place) {
  return REQUIRED_FIELDS.filter((field) => !place[field]);
}

function injectCalculatedFields(place) {
  return {
    ...place,
    open_status: getOpenStatus(place),
    missing_fields: getMissingFields(place),
    missing_required_fields: getMissingRequiredFields(place),
    is_outdated: catalog.isOutdated(place),
  };
}

const place = {
  create,
  update,
  findOneBySlug,
  search,
  getOpenStatus,
  getMissingFields,
  getMissingRequiredFields,
  isOutdated: catalog.isOutdated,
  CATEGORIES,
  CITIES: catalog.CITIES,
};

export default place;

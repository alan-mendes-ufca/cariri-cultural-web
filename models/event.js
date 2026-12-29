import database from "infra/database.js";
import catalog from "models/catalog.js";
import place from "models/place.js";
import { NotFoundError, ValidationError } from "infra/errors.js";

const DEFAULT_PERIOD_IN_DAYS = 30;

// A cidade do lugar vale mais do que a gravada no evento: se o cadastro do
// lugar for corrigido, a agenda acompanha.
const SELECT_EVENTS = `
  SELECT
    events.*,
    COALESCE(places.city, events.city) AS city,
    places.slug AS place_slug,
    places.name AS place_name,
    places.published_at AS place_published_at
  FROM
    events
  LEFT JOIN
    places ON places.id = events.place_id
`;

// Sem término informado, o evento vale até o fim do dia em que começa.
const EVENT_END = `
  COALESCE(
    events.ends_at,
    (
      date_trunc('day', events.starts_at AT TIME ZONE 'America/Fortaleza')
      + interval '1 day'
    ) AT TIME ZONE 'America/Fortaleza'
  )
`;

async function create(eventValues) {
  const values = await prepareValues(eventValues);

  const newEvent = await catalog.insertWithUniqueSlug(
    values.title,
    "events_slug_key",
    (slug) => runInsertQuery(slug, values),
  );

  return await findOneBySlug(newEvent.slug, { includeUnpublished: true });

  async function runInsertQuery(slug, values) {
    const results = await database.query({
      text: `
        INSERT INTO
          events (
            slug, title, summary, city, starts_at, ends_at, place_id, address,
            price_level, price_note, description, link_url, photos, source,
            verified_at, published_at, updated_by
          )
        VALUES
          (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
            $16, $17
          )
        RETURNING
          slug
      ;`,
      values: [slug, ...getColumnValues(values)],
    });

    return results.rows[0];
  }
}

async function update(slug, eventValues) {
  const currentEvent = await findOneBySlug(slug, { includeUnpublished: true });
  const values = await prepareValues({ ...currentEvent, ...eventValues });

  await runUpdateQuery(slug, values);
  return await findOneBySlug(slug, { includeUnpublished: true });

  async function runUpdateQuery(slug, values) {
    await database.query({
      text: `
        UPDATE
          events
        SET
          title = $2, summary = $3, city = $4, starts_at = $5, ends_at = $6,
          place_id = $7, address = $8, price_level = $9, price_note = $10,
          description = $11, link_url = $12, photos = $13, source = $14,
          verified_at = $15, published_at = $16, updated_by = $17,
          updated_at = NOW()
        WHERE
          slug = $1
      ;`,
      values: [slug, ...getColumnValues(values)],
    });
  }
}

async function prepareValues(eventValues) {
  const values = { ...eventValues };

  if (values.place_slug) {
    const placeFound = await place.findOneBySlug(values.place_slug, {
      includeUnpublished: true,
    });
    values.place_id = placeFound.id;
    values.place_published_at = placeFound.published_at;
    values.city = placeFound.city;
  } else {
    values.place_id = null;
  }

  if (!values.city) {
    throw new ValidationError({
      message: "Falta preencher: cidade.",
      action: "Escolha um lugar do catálogo ou informe a cidade.",
    });
  }

  if (
    values.ends_at &&
    new Date(values.ends_at) <= new Date(values.starts_at)
  ) {
    throw new ValidationError({
      message: "O término precisa ser depois do início.",
      action: "Ajuste as datas ou deixe o término vazio.",
    });
  }

  return catalog.applyPublication(values, getMissingRequiredFields);
}

// Na ordem das colunas de `create` e `update`, depois do slug.
function getColumnValues(values) {
  return [
    values.title,
    values.summary,
    values.city,
    values.starts_at,
    values.ends_at,
    values.place_id,
    values.address,
    values.price_level,
    values.price_note,
    values.description,
    values.link_url,
    // O `pg` transformaria a lista em array do Postgres, e não em JSON.
    JSON.stringify(values.photos || []),
    values.source,
    values.verified_at,
    values.published_at,
    values.updated_by,
  ];
}

async function findOneBySlug(slug, { includeUnpublished = false } = {}) {
  const eventFound = await runSelectQuery(slug, includeUnpublished);
  return injectCalculatedFields(eventFound);

  async function runSelectQuery(slug, includeUnpublished) {
    const results = await database.query({
      text: `
        ${SELECT_EVENTS}
        WHERE
          events.slug = $1
          AND (events.published_at IS NOT NULL OR $2)
        LIMIT
          1
      ;`,
      values: [slug, includeUnpublished],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message: "Não encontramos este evento.",
        action: "Confira o endereço ou volte para a agenda.",
      });
    }

    return results.rows[0];
  }
}

// `from` e `to` são datas (AAAA-MM-DD) de Fortaleza, e as duas entram.
async function findAllInPeriod({ from, to, city } = {}, now = new Date()) {
  const fromDate = from ? getMidnight(from) : now;
  const start = new Date(Math.max(fromDate, now));
  const end = to
    ? addDays(getMidnight(to), 1)
    : addDays(fromDate, DEFAULT_PERIOD_IN_DAYS);

  const results = await database.query({
    text: `
      ${SELECT_EVENTS}
      WHERE
        events.published_at IS NOT NULL
        AND ${EVENT_END} > $1
        AND events.starts_at < $2
        AND ($3::text IS NULL OR COALESCE(places.city, events.city) = $3)
      ORDER BY
        events.starts_at, events.slug
    ;`,
    values: [start, end, city],
  });

  return results.rows.map((eventFound) => injectCalculatedFields(eventFound));

  function getMidnight(date) {
    return new Date(
      Date.parse(date) + catalog.FORTALEZA_OFFSET_IN_MILLISECONDS,
    );
  }

  function addDays(date, days) {
    return new Date(date.getTime() + days * catalog.DAY_IN_MILLISECONDS);
  }
}

// Todos, sem olhar o período: um rascunho antigo não pode sumir da curadoria.
async function findAllUnpublished({ city } = {}) {
  const results = await database.query({
    text: `
      ${SELECT_EVENTS}
      WHERE
        events.published_at IS NULL
        AND ($1::text IS NULL OR COALESCE(places.city, events.city) = $1)
      ORDER BY
        events.starts_at, events.slug
    ;`,
    values: [city],
  });

  return results.rows.map((eventFound) => injectCalculatedFields(eventFound));
}

async function findUpcomingByPlaceId(placeId) {
  const results = await database.query({
    text: `
      ${SELECT_EVENTS}
      WHERE
        events.published_at IS NOT NULL
        AND events.place_id = $1
        AND ${EVENT_END} > NOW()
      ORDER BY
        events.starts_at, events.slug
    ;`,
    values: [placeId],
  });

  return results.rows.map((eventFound) => injectCalculatedFields(eventFound));
}

function getMissingRequiredFields(event) {
  const isFilled = {
    summary: event.summary,
    // Um lugar em rascunho não aparece para quem testa: não serve de endereço.
    location: event.address || (event.place_id && event.place_published_at),
    source: event.source,
    verified_at: event.verified_at,
  };

  return Object.keys(isFilled).filter((field) => !isFilled[field]);
}

function isOver(event, now = new Date()) {
  const end = event.ends_at
    ? new Date(event.ends_at).getTime()
    : catalog.getStartOfDayInFortaleza(new Date(event.starts_at)) +
      catalog.DAY_IN_MILLISECONDS +
      catalog.FORTALEZA_OFFSET_IN_MILLISECONDS;

  return end <= now.getTime();
}

function injectCalculatedFields(event) {
  return {
    ...event,
    is_over: isOver(event),
    is_outdated: catalog.isOutdated(event),
    missing_required_fields: getMissingRequiredFields(event),
  };
}

const event = {
  create,
  update,
  findOneBySlug,
  findAllInPeriod,
  findAllUnpublished,
  findUpcomingByPlaceId,
  getMissingRequiredFields,
  isOver,
};

export default event;

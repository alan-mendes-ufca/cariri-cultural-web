import { validate as isUuid } from "uuid";
import database from "infra/database.js";
import event from "models/event.js";
import place from "models/place.js";
import { NotFoundError } from "infra/errors.js";

const KINDS = ["wrong_data", "missing_place", "feedback"];

const SELECT_REPORTS = `
  SELECT
    reports.*,
    users.username,
    places.slug AS place_slug,
    places.name AS place_name,
    events.slug AS event_slug,
    events.title AS event_title
  FROM
    reports
  LEFT JOIN
    users ON users.id = reports.user_id
  LEFT JOIN
    places ON places.id = reports.place_id
  LEFT JOIN
    events ON events.id = reports.event_id
`;

async function create({ user_id, kind, message, place_slug, event_slug }) {
  // Sem `includeUnpublished`: rascunho não pode ser alvo, e responde 404.
  const placeFound = place_slug && (await place.findOneBySlug(place_slug));
  const eventFound = event_slug && (await event.findOneBySlug(event_slug));

  const newReport = await runInsertQuery();
  return await findOneById(newReport.id);

  async function runInsertQuery() {
    const results = await database.query({
      text: `
        INSERT INTO
          reports (user_id, kind, message, place_id, event_id)
        VALUES
          ($1, $2, $3, $4, $5)
        RETURNING
          id
      ;`,
      values: [user_id, kind, message, placeFound?.id, eventFound?.id],
    });

    return results.rows[0];
  }
}

async function findOneById(id) {
  const results = await database.query({
    text: `
      ${SELECT_REPORTS}
      WHERE
        reports.id = $1
    ;`,
    values: [id],
  });

  return results.rows[0];
}

async function findAllOpen() {
  const results = await database.query({
    text: `
      ${SELECT_REPORTS}
      WHERE
        reports.resolved_at IS NULL
      ORDER BY
        reports.created_at, reports.id
    ;`,
  });

  return results.rows;
}

async function resolve(id) {
  // Um id cortado não é um UUID, e o Postgres recusaria a consulta.
  if (!isUuid(id) || !(await runUpdateQuery(id))) {
    throw new NotFoundError({
      message: "Não encontramos este relato.",
      action: "Volte para a lista de relatos abertos.",
    });
  }

  return await findOneById(id);

  async function runUpdateQuery(id) {
    const results = await database.query({
      text: `
        UPDATE
          reports
        SET
          resolved_at = COALESCE(resolved_at, NOW()),
          updated_at = NOW()
        WHERE
          id = $1
      ;`,
      values: [id],
    });

    return results.rowCount > 0;
  }
}

const report = {
  create,
  findAllOpen,
  resolve,
  KINDS,
};

export default report;

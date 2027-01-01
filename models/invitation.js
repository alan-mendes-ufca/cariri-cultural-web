import { validate as isUuid } from "uuid";
import database from "infra/database.js";
import webserver from "infra/webserver.js";
import { NotFoundError } from "infra/errors.js";

const EXPIRATION_IN_MILLISECONDS = 60 * 60 * 24 * 7 * 1000; // 7 Days

async function create({ note, created_by } = {}) {
  const expiresAt = new Date(Date.now() + EXPIRATION_IN_MILLISECONDS);

  const newInvitation = await runInsertQuery(note, created_by, expiresAt);
  return injectUrl(newInvitation);

  async function runInsertQuery(note, createdBy, expiresAt) {
    const results = await database.query({
      text: `
        INSERT INTO
          invitations (note, created_by, expires_at)
        VALUES
          ($1, $2, $3)
        RETURNING
          *
      ;`,
      values: [note || null, createdBy || null, expiresAt],
    });

    return results.rows[0];
  }
}

async function findAll() {
  const invitationsFound = await runSelectQuery();
  return invitationsFound.map(injectUrl);

  async function runSelectQuery() {
    const results = await database.query({
      text: `
        SELECT
          invitations.*,
          users.username AS used_by_username
        FROM
          invitations
        LEFT JOIN
          users ON users.id = invitations.used_by
        ORDER BY
          invitations.created_at DESC
      ;`,
    });

    return results.rows;
  }
}

async function findOneValidById(id) {
  // Um link cortado não é um UUID, e o Postgres recusaria a consulta.
  if (!isUuid(id)) {
    throw createInvalidInvitationError();
  }

  const invitationFound = await runSelectQuery(id);
  return injectUrl(invitationFound);

  async function runSelectQuery(id) {
    const results = await database.query({
      text: `
        SELECT
          *
        FROM
          invitations
        WHERE
          id = $1
          AND used_at IS NULL
          AND expires_at > NOW()
        LIMIT
          1
      ;`,
      values: [id],
    });

    if (results.rowCount === 0) {
      throw createInvalidInvitationError();
    }

    return results.rows[0];
  }
}

// Usado, vencido ou inexistente: a resposta é sempre a mesma.
function createInvalidInvitationError() {
  return new NotFoundError({
    message: "Este convite não vale mais.",
    action: "Peça um novo a quem te convidou.",
  });
}

function injectUrl(invitationObject) {
  return {
    ...invitationObject,
    url: `${webserver.origin}/convite/${invitationObject.id}`,
  };
}

const invitation = {
  create,
  findAll,
  findOneValidById,
  createInvalidInvitationError,
  EXPIRATION_IN_MILLISECONDS,
};

export default invitation;

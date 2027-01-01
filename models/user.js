import crypto from "node:crypto";
import database from "infra/database.js";
import features from "models/features.js";
import invitation from "models/invitation.js";
import password from "models/password.js";
import { ValidationError, NotFoundError } from "infra/errors.js";

async function findOneById(id) {
  const userFound = await runSelectQuery(id);

  return userFound;

  async function runSelectQuery(id) {
    const results = await database.query({
      text: `
        SELECT
          *
        FROM
          users
        WHERE
          id = $1
        LIMIT
          1
        ;`,
      values: [id],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message: "O id informado não foi encontrado no sistema.",
        action: "Verifique se o id está digitado corretamente.",
      });
    }

    return results.rows[0];
  }
}

async function findOneByUsername(username) {
  const userFound = await runSelectQuery(username);

  return userFound;

  async function runSelectQuery(username) {
    const results = await database.query({
      text: `
        SELECT
          *
        FROM
          users
        WHERE
          LOWER(username) = LOWER($1)
        LIMIT
          1
        ;`,
      values: [username],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message: "Não encontramos essa pessoa.",
        action: "Confira se o nome de usuário está escrito corretamente.",
      });
    }

    return results.rows[0];
  }
}

async function findOneByEmail(email) {
  const userFound = await runSelectQuery(email);

  return userFound;

  async function runSelectQuery(email) {
    const results = await database.query({
      text: `
        SELECT
          *
        FROM
          users
        WHERE
          LOWER(email) = LOWER($1)
        LIMIT
          1
        ;`,
      values: [email],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message: "O email informado não foi encontrado no sistema.",
        action: "Verifique se o email está digitado corretamente.",
      });
    }

    return results.rows[0];
  }
}

async function createFromInvitation(invitationId, userInputValues) {
  // O convite vem antes da unicidade: quem não foi convidado não descobre
  // quais e-mails têm conta.
  await invitation.findOneValidById(invitationId);
  await validateUniqueUsername(userInputValues.username);
  await validateUniqueEmail(userInputValues.email);

  const hashedPassword = await password.hash(userInputValues.password);

  const newUser = await runClaimAndInsertQuery({
    ...userInputValues,
    id: crypto.randomUUID(),
    password: hashedPassword,
    features: features.tester,
  });
  return newUser;

  // Uma só instrução: ou o convite é gasto e a conta criada, ou nada acontece.
  async function runClaimAndInsertQuery(userValues) {
    let results;

    try {
      results = await database.query({
        text: `
          WITH claimed AS (
            UPDATE
              invitations
            SET
              used_at = NOW(),
              used_by = $2,
              updated_at = NOW()
            WHERE
              id = $1
              AND used_at IS NULL
              AND expires_at > NOW()
            RETURNING
              id
          )
          INSERT INTO
            users (id, username, email, password, features)
          SELECT
            $2, $3, $4, $5, $6
          FROM
            claimed
          RETURNING
            *
          ;`,
        values: [
          invitationId,
          userValues.id,
          userValues.username,
          userValues.email,
          userValues.password,
          userValues.features,
        ],
      });
    } catch (error) {
      throwIfDuplicated(error);
      throw error;
    }

    if (results.rowCount === 0) {
      throw invitation.createInvalidInvitationError();
    }

    return results.rows[0];
  }
}

async function update(username, userInputValues) {
  const currentUser = await findOneByUsername(username);

  if ("username" in userInputValues) {
    await validateUniqueUsername(userInputValues.username, currentUser.id);
  }

  if ("email" in userInputValues) {
    await validateUniqueEmail(userInputValues.email, currentUser.id);
  }

  if ("password" in userInputValues) {
    await hashPasswordInObject(userInputValues);
  }

  const userWithNewValues = { ...currentUser, ...userInputValues };

  const updatedUser = await runUpdateQuery(userWithNewValues);
  return updatedUser;

  async function runUpdateQuery(userWithNewValues) {
    let results;

    try {
      results = await database.query({
        text: `
        UPDATE
          users
        SET
          username = $2,
          email = $3,
          password = $4,
          updated_at = NOW()
        WHERE
          id = $1
        RETURNING
          *
      `,
        values: [
          userWithNewValues.id,
          userWithNewValues.username,
          userWithNewValues.email,
          userWithNewValues.password,
        ],
      });
    } catch (error) {
      throwIfDuplicated(error);
      throw error;
    }

    return results.rows[0];
  }
}

async function validateUniqueUsername(username, ignoredUserId = null) {
  const results = await database.query({
    text: `
      SELECT
        username
      FROM
        users
      WHERE
        LOWER(username) = LOWER($1)
        AND id IS DISTINCT FROM $2
      ;`,
    values: [username, ignoredUserId],
  });

  if (results.rowCount > 0) {
    throw createDuplicatedUsernameError();
  }
}

async function validateUniqueEmail(email, ignoredUserId = null) {
  const results = await database.query({
    text: `
      SELECT
        email
      FROM
        users
      WHERE
        LOWER(email) = LOWER($1)
        AND id IS DISTINCT FROM $2
      ;`,
    values: [email, ignoredUserId],
  });

  if (results.rowCount > 0) {
    throw createDuplicatedEmailError();
  }
}

// Dois pedidos simultâneos passam pela checagem acima. Quem decide é o índice
// único do banco (código 23505), e a resposta precisa ser a mesma.
function throwIfDuplicated(error) {
  if (error.cause?.code !== "23505") {
    return;
  }

  if (error.cause.constraint.startsWith("users_username")) {
    throw createDuplicatedUsernameError();
  }

  if (error.cause.constraint.startsWith("users_email")) {
    throw createDuplicatedEmailError();
  }
}

function createDuplicatedUsernameError() {
  return new ValidationError({
    message: "Este nome de usuário já está em uso.",
    action: "Escolha outro nome de usuário.",
  });
}

function createDuplicatedEmailError() {
  return new ValidationError({
    message: "Este e-mail já está em uso.",
    action: "Use outro e-mail ou entre com a conta que já existe.",
  });
}

async function hashPasswordInObject(userInputValues) {
  const hashedPassword = await password.hash(userInputValues.password);
  userInputValues.password = hashedPassword;
}

async function addFeatures(userId, features) {
  const updatedUser = await runUpdateQuery(userId, features);
  return updatedUser;

  async function runUpdateQuery(userId, features) {
    const results = await database.query({
      text: `
       UPDATE
         users
       SET
         features = array_cat(features, $2),
         updated_at = NOW()
       WHERE
         id = $1
       RETURNING
         *
       ;`,
      values: [userId, features],
    });

    return results.rows[0];
  }
}

const user = {
  createFromInvitation,
  findOneById,
  findOneByUsername,
  findOneByEmail,
  update,
  addFeatures,
};

export default user;

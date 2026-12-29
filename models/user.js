import database from "infra/database.js";
import features from "models/features.js";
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

async function create(userInputValues) {
  await validateUniqueUsername(userInputValues.username);
  await validateUniqueEmail(userInputValues.email);
  await hashPasswordInObject(userInputValues);

  const newUser = await runInsertQuery(userInputValues);
  return newUser;

  async function runInsertQuery(userInputValues) {
    const results = await database.query({
      text: `
        INSERT INTO
          users (username, email, password, features)
        VALUES
          ($1, $2, $3, $4)
        RETURNING
          *
        ;`,
      values: [
        userInputValues.username,
        userInputValues.email,
        userInputValues.password,
        features.tester,
      ],
    });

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
  create,
  findOneById,
  findOneByUsername,
  findOneByEmail,
  update,
  addFeatures,
};

export default user;

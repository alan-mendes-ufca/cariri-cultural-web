// Limita as tentativas de login por endereço de IP. Fica no banco porque, na
// Vercel, cada função tem a própria memória. Não é por e-mail: assim, ninguém
// de fora consegue trancar a conta de outra pessoa.
import database from "infra/database.js";
import { TooManyRequestsError } from "infra/errors.js";

const MAX_ATTEMPTS = 10;
const WINDOW_IN_MINUTES = 15;

// Grava antes de contar, para que tentativas simultâneas também contem.
async function register(ip) {
  await database.query({
    text: `
      WITH expired AS (
        DELETE FROM
          login_attempts
        WHERE
          created_at < NOW() - make_interval(mins => $2)
      )
      INSERT INTO
        login_attempts (ip)
      VALUES
        ($1)
    ;`,
    values: [ip, WINDOW_IN_MINUTES],
  });

  const results = await database.query({
    text: `
      SELECT
        count(*)::int
      FROM
        login_attempts
      WHERE
        ip = $1
        AND created_at >= NOW() - make_interval(mins => $2)
    ;`,
    values: [ip, WINDOW_IN_MINUTES],
  });

  if (results.rows[0].count > MAX_ATTEMPTS) {
    throw new TooManyRequestsError({
      message: "Foram tentativas demais para entrar.",
      action: `Espere ${WINDOW_IN_MINUTES} minutos e tente novamente.`,
    });
  }
}

async function clear(ip) {
  await database.query({
    text: "DELETE FROM login_attempts WHERE ip = $1;",
    values: [ip],
  });
}

const loginAttempt = {
  register,
  clear,
  MAX_ATTEMPTS,
  WINDOW_IN_MINUTES,
};

export default loginAttempt;

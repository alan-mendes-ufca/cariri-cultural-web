// Cria a conta de quem cuida do catálogo. Se o e-mail já tiver conta, dá as
// permissões e troca a senha: serve também para quem a esqueceu.
// Só importa por caminho relativo, porque roda direto no Node, fora do Next.js.
import crypto from "node:crypto";
import database from "../database.js";
import features from "../../models/features.js";
import password from "../../models/password.js";

async function createCurator(email, username) {
  if (!email || !username) {
    console.error("Uso: npm run curator:add -- voce@exemplo.com seunome");
    process.exitCode = 1;
    return;
  }

  const newPassword = crypto.randomBytes(12).toString("base64url");
  const values = [email, await password.hash(newPassword), features.curator];

  const updated = await database.query({
    text: `
      UPDATE
        users
      SET
        password = $2,
        features = $3,
        updated_at = NOW()
      WHERE
        LOWER(email) = LOWER($1)
      RETURNING
        username
    ;`,
    values,
  });

  if (updated.rowCount === 0) {
    await database.query({
      text: `
        INSERT INTO
          users (email, password, features, username)
        VALUES
          ($1, $2, $3, $4)
      ;`,
      values: [...values, username],
    });
  }

  const savedUsername = updated.rows[0]?.username || username;
  console.log(`${savedUsername} faz parte da curadoria.`);
  console.log(`Senha provisória: ${newPassword}`);
  console.log("Entre em /entrar e troque a senha em Conta.");
}

createCurator(process.argv[2], process.argv[3]).catch((error) => {
  console.error("Não foi possível criar a conta.", error.cause || error);
  process.exitCode = 1;
});

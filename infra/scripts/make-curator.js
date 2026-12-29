// Dá as permissões de curadoria a uma conta que já existe.
// Só importa por caminho relativo, porque roda direto no Node, fora do Next.js.
import database from "../database.js";
import features from "../../models/features.js";

async function makeCurator(email) {
  if (!email) {
    console.error("Informe o e-mail: npm run curator:add -- voce@exemplo.com");
    process.exitCode = 1;
    return;
  }

  // As permissões de curador já incluem todas as de testador.
  const results = await database.query({
    text: `
      UPDATE
        users
      SET
        features = $2,
        updated_at = NOW()
      WHERE
        LOWER(email) = LOWER($1)
      RETURNING
        username
    ;`,
    values: [email, features.curator],
  });

  if (results.rowCount === 0) {
    console.error("Nenhuma conta usa este e-mail. Crie a conta primeiro.");
    process.exitCode = 1;
    return;
  }

  console.log(`${results.rows[0].username} agora faz parte da curadoria.`);
}

makeCurator(process.argv[2]).catch((error) => {
  console.error("Não foi possível alterar a conta.", error.cause || error);
  process.exitCode = 1;
});

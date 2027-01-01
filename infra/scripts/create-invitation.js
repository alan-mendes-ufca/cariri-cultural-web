// Cria um convite sem precisar de conta: é assim que nasce o primeiro.
// Só importa por caminho relativo, porque roda direto no Node, fora do Next.js.
import database from "../database.js";
import webserver from "../webserver.js";

async function createInvitation() {
  if (webserver.origin.endsWith("undefined")) {
    throw new Error("Defina VERCEL_PROJECT_PRODUCTION_URL para montar o link.");
  }

  const results = await database.query(`
    INSERT INTO
      invitations (note, expires_at)
    VALUES
      ('Criado por script', NOW() + interval '7 days')
    RETURNING
      id
  ;`);

  console.log(`\n${webserver.origin}/convite/${results.rows[0].id}\n`);
  console.log("O link vale por 7 dias e cria uma única conta.");
}

createInvitation().catch((error) => {
  console.error("Não foi possível criar o convite.", error.cause || error);
  process.exitCode = 1;
});

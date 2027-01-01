// Os testes apagam o banco inteiro: por isso têm um só deles.
import pg from "pg";

const TEST_DATABASE = "test_db";

async function createTestDatabase() {
  const client = new pg.Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
  });

  await client.connect();

  try {
    await client.query(`CREATE DATABASE ${TEST_DATABASE};`);
  } catch (error) {
    // 42P04: o banco já existe.
    if (error.code !== "42P04") {
      throw error;
    }
  } finally {
    await client.end();
  }
}

createTestDatabase().catch((error) => {
  console.error("Não foi possível criar o banco de testes.", error);
  process.exitCode = 1;
});

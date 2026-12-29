import pg from "pg";
import { ServiceError } from "./errors.js";

const { Client, types } = pg;

// `date` não tem hora. Sem isto, o `pg` criaria uma data à meia-noite do fuso
// do servidor, que pode virar o dia anterior ao sair em UTC.
types.setTypeParser(types.builtins.DATE, (value) => value);

// `numeric` chega como texto. Aqui só guarda coordenadas, que cabem em um número.
types.setTypeParser(types.builtins.NUMERIC, Number);

async function query(queryObject) {
  let client;
  try {
    client = await getNewClient();
    const result = await client.query(queryObject);
    return result;
  } catch (error) {
    const serviceErrorObject = new ServiceError({
      message: "Erro na conexão com Banco ou na Query.",
      cause: error,
    });
    throw serviceErrorObject;
  } finally {
    await client?.end();
  }
}

async function getNewClient() {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    ssl: getSSLValues(),
  });

  await client.connect();
  return client;
}

const database = {
  query,
  getNewClient,
};

export default database;

function getSSLValues() {
  if (process.env.POSTGRES_CA) {
    return {
      ca: process.env.POSTGRES_CA,
    };
  }

  return process.env.NODE_ENV === "production" ? true : false;
}

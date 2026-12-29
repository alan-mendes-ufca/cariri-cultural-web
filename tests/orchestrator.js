import retry from "async-retry";
import { faker } from "@faker-js/faker";

import database from "infra/database.js";
import event from "models/event.js";
import features from "models/features.js";
import invitation from "models/invitation.js";
import migrator from "models/migrator.js";
import place from "models/place.js";
import user from "models/user.js";
import session from "models/session.js";
import webserver from "infra/webserver.js";

async function waitForAllServices() {
  await waitForWebServer();

  async function waitForWebServer() {
    return retry(fetchStatusPage, {
      retries: 100,
      maxTimeout: 1000,
    });

    async function fetchStatusPage() {
      const response = await fetch(`${webserver.origin}/api/v1/status`);

      if (response.status !== 200) {
        throw Error();
      }
    }
  }
}

async function clearDatabase() {
  // Apaga tudo. Sem esta trava, um teste levaria junto o catálogo e as contas
  // do banco de desenvolvimento.
  if (process.env.POSTGRES_DB !== "test_db") {
    throw new Error("Os testes só podem limpar `test_db`. Rode `npm test`.");
  }

  await database.query("drop schema public cascade; create schema public;");
}

async function runPendingMigrations() {
  await migrator.runPendingMigrations();
}

async function createInvitation(invitationObject) {
  return await invitation.create(invitationObject);
}

async function createUser(userObject) {
  const invitationId =
    userObject?.invitation_id || (await createInvitation()).id;

  return await user.createFromInvitation(invitationId, {
    username:
      userObject?.username || faker.internet.username().replace(/[_.-]/g, ""),
    email: userObject?.email || faker.internet.email(),
    password: userObject?.password || "validpassword",
  });
}

async function createCurator(userObject) {
  const createdUser = await createUser(userObject);
  const curatorFeatures = features.curator.filter(
    (feature) => !createdUser.features.includes(feature),
  );

  return await addFeaturesToUser(createdUser, curatorFeatures);
}

// Sem valores, cria um lugar publicado só com o mínimo.
async function createPlace(placeObject) {
  return await place.create({
    name: `Lugar ${faker.string.alphanumeric(10)}`,
    category: "cultura",
    city: "Crato",
    summary: "O que é e por que ir",
    address: "Rua de teste, 1, Centro",
    source: "Visita",
    verified_at: "2026-12-01",
    published_at: new Date(),
    ...placeObject,
  });
}

// Sem valores, cria um evento publicado que começa em uma hora.
async function createEvent(eventObject) {
  return await event.create({
    title: `Evento ${faker.string.alphanumeric(10)}`,
    city: "Crato",
    summary: "O que é e por que ir",
    starts_at: new Date(Date.now() + 60 * 60 * 1000),
    address: "Praça de teste, Centro",
    source: "Instagram da organização",
    verified_at: "2026-12-01",
    published_at: new Date(),
    ...eventObject,
  });
}

async function createSession(userObject) {
  return await session.create(userObject.id);
}

async function addFeaturesToUser(userObject, newFeatures) {
  const updatedUser = await user.addFeatures(userObject.id, newFeatures);
  return updatedUser;
}

const orchestrator = {
  waitForAllServices,
  clearDatabase,
  runPendingMigrations,
  createInvitation,
  createUser,
  createCurator,
  createPlace,
  createEvent,
  createSession,
  addFeaturesToUser,
};

export default orchestrator;

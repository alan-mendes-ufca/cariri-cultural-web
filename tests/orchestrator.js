import retry from "async-retry";
import { faker } from "@faker-js/faker";

import database from "infra/database.js";
import features from "models/features.js";
import invitation from "models/invitation.js";
import migrator from "models/migrator.js";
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
  createSession,
  addFeaturesToUser,
};

export default orchestrator;

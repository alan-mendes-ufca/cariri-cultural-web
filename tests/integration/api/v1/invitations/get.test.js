import database from "infra/database.js";
import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/invitations", () => {
  describe("Anonymous user", () => {
    test("Listing invitations", async () => {
      const response = await fetch(`${webserver.origin}/api/v1/invitations`);

      expect(response.status).toBe(403);
    });
  });

  describe("Tester", () => {
    test("Listing invitations", async () => {
      const tester = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(tester);

      const response = await getInvitations(sessionObject.token);

      expect(response.status).toBe(403);
    });
  });

  describe("With `read:invitation:all`", () => {
    test("With open and used invitations", async () => {
      await orchestrator.clearDatabase();
      await orchestrator.runPendingMigrations();

      const curator = await orchestrator.createCurator();
      await orchestrator.addFeaturesToUser(curator, ["read:invitation:all"]);
      const sessionObject = await orchestrator.createSession(curator);

      const usedInvitation = await orchestrator.createInvitation({
        note: "Usado",
      });
      const guest = await orchestrator.createUser({
        username: "convidada",
        invitation_id: usedInvitation.id,
      });
      const openInvitation = await orchestrator.createInvitation({
        note: "Aberto",
        created_by: curator.id,
      });

      const response = await getInvitations(sessionObject.token);

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      // O terceiro é o convite com que a própria conta da curadoria nasceu.
      expect(responseBody).toHaveLength(3);
      expect(responseBody[0]).toEqual({
        id: openInvitation.id,
        note: "Aberto",
        url: `${webserver.origin}/convite/${openInvitation.id}`,
        created_at: openInvitation.created_at.toISOString(),
        expires_at: openInvitation.expires_at.toISOString(),
        used_at: null,
        used_by: null,
      });
      expect(responseBody[1]).toEqual({
        id: usedInvitation.id,
        note: "Usado",
        url: `${webserver.origin}/convite/${usedInvitation.id}`,
        created_at: usedInvitation.created_at.toISOString(),
        expires_at: usedInvitation.expires_at.toISOString(),
        used_at: responseBody[1].used_at,
        used_by: "convidada",
      });
      expect(Date.parse(responseBody[1].used_at)).not.toBeNaN();

      // Conta excluída: o convite continua usado, sem dizer por quem.
      await database.query({
        text: "DELETE FROM users WHERE id = $1;",
        values: [guest.id],
      });

      const secondResponse = await getInvitations(sessionObject.token);
      const secondResponseBody = await secondResponse.json();

      expect(secondResponseBody[1].used_by).toBeNull();
      expect(secondResponseBody[1].used_at).toBe(responseBody[1].used_at);
    });
  });
});

async function getInvitations(sessionToken) {
  return await fetch(`${webserver.origin}/api/v1/invitations`, {
    headers: { Cookie: `session_id=${sessionToken}` },
  });
}

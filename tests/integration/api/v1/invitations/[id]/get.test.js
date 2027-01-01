import invitation from "models/invitation.js";
import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";

let readerToken;

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();

  const reader = await orchestrator.createUser();
  await orchestrator.addFeaturesToUser(reader, ["read:invitation"]);
  readerToken = (await orchestrator.createSession(reader)).token;
});

const invalidInvitationError = {
  name: "NotFoundError",
  message: "Este convite não vale mais.",
  action: "Peça um novo a quem te convidou.",
  status_code: 404,
};

describe("GET /api/v1/invitations/[id]", () => {
  describe("Anonymous user", () => {
    test("With valid invitation", async () => {
      const createdInvitation = await orchestrator.createInvitation();

      const response = await fetch(
        `${webserver.origin}/api/v1/invitations/${createdInvitation.id}`,
      );

      expect(response.status).toBe(403);
    });
  });

  describe("With `read:invitation`", () => {
    test("With valid invitation", async () => {
      const createdInvitation = await orchestrator.createInvitation({
        note: "Só a curadoria vê",
      });

      const response = await getInvitation(createdInvitation.id);

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: createdInvitation.id,
        expires_at: createdInvitation.expires_at.toISOString(),
      });
    });

    test("With used invitation", async () => {
      const usedInvitation = await orchestrator.createInvitation();
      await orchestrator.createUser({ invitation_id: usedInvitation.id });

      const response = await getInvitation(usedInvitation.id);

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(invalidInvitationError);
    });

    test("With expired invitation", async () => {
      jest.useFakeTimers({
        now: new Date(Date.now() - invitation.EXPIRATION_IN_MILLISECONDS),
      });
      const expiredInvitation = await orchestrator.createInvitation();
      jest.useRealTimers();

      const response = await getInvitation(expiredInvitation.id);

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(invalidInvitationError);
    });

    test("With nonexistent invitation", async () => {
      const response = await getInvitation(
        "7f1b1d5e-52a5-4b3f-8f0a-0f5a3f0c9f11",
      );

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(invalidInvitationError);
    });

    test("With malformed `id`", async () => {
      const response = await getInvitation("link-cortado");

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(invalidInvitationError);
    });
  });

  describe("Tester", () => {
    test("With valid invitation", async () => {
      const createdInvitation = await orchestrator.createInvitation();
      const tester = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(tester);

      const response = await fetch(
        `${webserver.origin}/api/v1/invitations/${createdInvitation.id}`,
        { headers: { Cookie: `session_id=${sessionObject.token}` } },
      );

      expect(response.status).toBe(403);
    });
  });
});

async function getInvitation(id) {
  return await fetch(`${webserver.origin}/api/v1/invitations/${id}`, {
    headers: { Cookie: `session_id=${readerToken}` },
  });
}

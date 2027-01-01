import { version as uuidVersion } from "uuid";
import invitation from "models/invitation.js";
import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/invitations", () => {
  describe("Anonymous user", () => {
    test("Creating an invitation", async () => {
      const response = await postInvitation({});

      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: "Entre com uma conta que tenha acesso e tente novamente.",
        status_code: 403,
      });
    });
  });

  describe("Tester", () => {
    test("Creating an invitation", async () => {
      const tester = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(tester);

      const response = await postInvitation({}, sessionObject.token);

      expect(response.status).toBe(403);
    });
  });

  describe("Curator", () => {
    test("Creating an invitation", async () => {
      const curator = await orchestrator.createCurator();
      const sessionObject = await orchestrator.createSession(curator);

      const response = await postInvitation({}, sessionObject.token);

      expect(response.status).toBe(403);
    });
  });

  describe("With `create:invitation`", () => {
    let sessionObject;

    beforeAll(async () => {
      const curator = await orchestrator.createCurator();
      await orchestrator.addFeaturesToUser(curator, ["create:invitation"]);
      sessionObject = await orchestrator.createSession(curator);
    });

    test("With `note`", async () => {
      const response = await postInvitation(
        { note: "  Primeira pessoa " },
        sessionObject.token,
      );

      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: responseBody.id,
        url: `${webserver.origin}/convite/${responseBody.id}`,
        expires_at: responseBody.expires_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);

      const invitationInDatabase = await invitation.findOneValidById(
        responseBody.id,
      );

      expect(invitationInDatabase.note).toBe("Primeira pessoa");
      expect(invitationInDatabase.created_by).toBe(sessionObject.user_id);

      const lifetime =
        Date.parse(responseBody.expires_at) -
        invitationInDatabase.created_at.getTime();
      const difference = Math.abs(
        invitation.EXPIRATION_IN_MILLISECONDS - lifetime,
      );

      expect(invitation.EXPIRATION_IN_MILLISECONDS).toBe(
        7 * 24 * 60 * 60 * 1000,
      );
      expect(difference).toBeLessThanOrEqual(5000);
    });

    test("Without body", async () => {
      const response = await fetch(`${webserver.origin}/api/v1/invitations`, {
        method: "POST",
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(201);

      const responseBody = await response.json();
      const invitationInDatabase = await invitation.findOneValidById(
        responseBody.id,
      );

      expect(invitationInDatabase.note).toBeNull();
    });

    test("With `note` over 60 characters", async () => {
      const response = await postInvitation(
        { note: "a".repeat(61) },
        sessionObject.token,
      );

      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "A anotação pode ter no máximo 60 caracteres.",
        action: "Ajuste os dados e tente novamente.",
        status_code: 400,
      });
    });
  });
});

async function postInvitation(body, sessionToken) {
  return await fetch(`${webserver.origin}/api/v1/invitations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(sessionToken && { Cookie: `session_id=${sessionToken}` }),
    },
    body: JSON.stringify(body),
  });
}

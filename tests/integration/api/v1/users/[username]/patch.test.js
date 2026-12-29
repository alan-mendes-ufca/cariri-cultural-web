import features from "models/features.js";
import password from "models/password.js";
import user from "models/user.js";
import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("PATCH /api/v1/users/[username]", () => {
  describe("Anonymous user", () => {
    test("With unique `username`", async () => {
      const createdUser = await orchestrator.createUser();

      const response = await patchUser(createdUser.username, {
        username: "anonimo",
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Tester", () => {
    let tester;
    let sessionToken;

    beforeEach(async () => {
      tester = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(tester);
      sessionToken = sessionObject.token;
    });

    test("With nonexistent `username`", async () => {
      const response = await patchUser(
        "UsuarioInexistente",
        { username: "novonome" },
        sessionToken,
      );

      expect(response.status).toBe(404);
    });

    test("Targeting another person", async () => {
      const anotherUser = await orchestrator.createUser();

      const response = await patchUser(
        anotherUser.username,
        { password: "senhatrocada" },
        sessionToken,
      );

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você só pode alterar a sua própria conta.",
        action: "Volte para a sua conta e tente novamente.",
        status_code: 403,
      });
    });

    test("With duplicated `username`", async () => {
      await orchestrator.createUser({ username: "ocupado" });

      const response = await patchUser(
        tester.username,
        { username: "Ocupado" },
        sessionToken,
      );

      expect(response.status).toBe(400);
      expect((await response.json()).message).toBe(
        "Este nome de usuário já está em uso.",
      );
    });

    test("With duplicated `email`", async () => {
      await orchestrator.createUser({ email: "ocupado@curso.dev" });

      const response = await patchUser(
        tester.username,
        { email: "Ocupado@curso.dev" },
        sessionToken,
      );

      expect(response.status).toBe(400);
      expect((await response.json()).message).toBe(
        "Este e-mail já está em uso.",
      );
    });

    test("With unique `username`", async () => {
      const response = await patchUser(
        tester.username,
        { username: "nomeunico" },
        sessionToken,
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: tester.id,
        username: "nomeunico",
        features: features.tester,
        created_at: tester.created_at.toISOString(),
        updated_at: responseBody.updated_at,
      });
      expect(responseBody.updated_at > responseBody.created_at).toBe(true);
    });

    test("With own `username` in another case and own `email`", async () => {
      const response = await patchUser(
        tester.username,
        { username: tester.username.toUpperCase(), email: tester.email },
        sessionToken,
      );

      expect(response.status).toBe(200);
      expect((await response.json()).username).toBe(
        tester.username.toUpperCase(),
      );
    });

    test("With unique `email`", async () => {
      const response = await patchUser(
        tester.username,
        { email: "emailunico@curso.dev" },
        sessionToken,
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).not.toHaveProperty("email");

      const userInDatabase = await user.findOneById(tester.id);

      expect(userInDatabase.email).toBe("emailunico@curso.dev");
    });

    test("With new `password`", async () => {
      const response = await patchUser(
        tester.username,
        { password: "senhanova1" },
        sessionToken,
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).not.toHaveProperty("password");

      const { password: storedPassword } = await user.findOneById(tester.id);

      expect(await password.compare("senhanova1", storedPassword)).toBe(true);
      expect(await password.compare("validpassword", storedPassword)).toBe(
        false,
      );
    });

    test("With `features`", async () => {
      const response = await patchUser(
        tester.username,
        { features: features.curator },
        sessionToken,
      );

      expect(response.status).toBe(400);

      const userInDatabase = await user.findOneById(tester.id);

      expect(userInDatabase.features).toEqual(features.tester);
    });

    test("Without data", async () => {
      const response = await patchUser(tester.username, {}, sessionToken);

      expect(response.status).toBe(400);
    });
  });

  describe("Curator", () => {
    test("Setting a temporary `password` for another person", async () => {
      const curator = await orchestrator.createCurator();
      const sessionObject = await orchestrator.createSession(curator);
      const tester = await orchestrator.createUser();

      const response = await patchUser(
        tester.username,
        { password: "provisoria" },
        sessionObject.token,
      );

      expect(response.status).toBe(200);
      expect(await response.json()).not.toHaveProperty("email");

      const loginResponse = await fetch(`${webserver.origin}/api/v1/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: tester.email, password: "provisoria" }),
      });

      expect(loginResponse.status).toBe(201);
    });
  });
});

async function patchUser(username, body, sessionToken) {
  return await fetch(`${webserver.origin}/api/v1/users/${username}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(sessionToken && { Cookie: `session_id=${sessionToken}` }),
    },
    body: JSON.stringify(body),
  });
}

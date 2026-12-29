import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";
import features from "models/features.js";
beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/users/[username]", () => {
  describe("Anonymous user", () => {
    test("With existing username", async () => {
      await orchestrator.createUser({ username: "existente" });

      const response = await fetch(
        `${webserver.origin}/api/v1/users/existente`,
      );

      expect(response.status).toBe(403);
    });
  });

  describe("Tester", () => {
    let sessionObject;

    beforeAll(async () => {
      const tester = await orchestrator.createUser();
      sessionObject = await orchestrator.createSession(tester);
    });

    test.each(["MesmoCase", "mesmocase"])("With `%s`", async (username) => {
      if (username === "MesmoCase") {
        await orchestrator.createUser({ username: "MesmoCase" });
      }

      const response = await getUser(username);

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      // Sem `email` nem `password`
      expect(responseBody).toEqual({
        id: responseBody.id,
        username: "MesmoCase",
        features: features.tester,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });
    });

    test("With nonexistent username", async () => {
      const response = await getUser("UsuarioInexistente");

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({
        name: "NotFoundError",
        message: "Não encontramos essa pessoa.",
        action: "Confira se o nome de usuário está escrito corretamente.",
        status_code: 404,
      });
    });

    async function getUser(username) {
      return await fetch(`${webserver.origin}/api/v1/users/${username}`, {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
    }
  });
});

import { version as uuidVersion } from "uuid";
import setCookieParser from "set-cookie-parser";
import database from "infra/database.js";
import features from "models/features.js";
import invitation from "models/invitation.js";
import password from "models/password.js";
import session from "models/session.js";
import user from "models/user.js";
import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";

let creatorToken;

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();

  const creator = await orchestrator.createUser();
  await orchestrator.addFeaturesToUser(creator, ["create:user"]);
  creatorToken = (await orchestrator.createSession(creator)).token;
});

const invalidInvitationError = {
  name: "NotFoundError",
  message: "Este convite não vale mais.",
  action: "Peça um novo a quem te convidou.",
  status_code: 404,
};

describe("POST /api/v1/users", () => {
  describe("Anonymous user", () => {
    test("With valid invitation and valid data", async () => {
      const createdInvitation = await orchestrator.createInvitation();

      const response = await fetch(`${webserver.origin}/api/v1/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invitation_id: createdInvitation.id,
          username: "semconvite",
          email: "semconvite@curso.dev",
          password: "senha123",
        }),
      });

      expect(response.status).toBe(403);

      const invitationInDatabase = await findInvitation(createdInvitation.id);

      expect(invitationInDatabase.used_at).toBeNull();
    });
  });

  describe("With `create:user`", () => {
    test("With valid invitation and valid data", async () => {
      const createdInvitation = await orchestrator.createInvitation();

      const response = await postUser({
        invitation_id: createdInvitation.id,
        username: "primeirapessoa",
        email: "primeira@curso.dev",
        password: "senha123",
      });

      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: responseBody.id,
        username: "primeirapessoa",
        email: "primeira@curso.dev",
        features: features.tester,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

      const userInDatabase = await user.findOneByUsername("primeirapessoa");

      expect(await password.compare("senha123", userInDatabase.password)).toBe(
        true,
      );
      expect(
        await password.compare("SenhaErrada", userInDatabase.password),
      ).toBe(false);

      // O convite foi gasto por esta pessoa
      const invitationInDatabase = await findInvitation(createdInvitation.id);

      expect(invitationInDatabase.used_by).toBe(responseBody.id);
      expect(invitationInDatabase.used_at).not.toBeNull();

      // A sessão já está aberta
      const parsedSetCookie = setCookieParser(response, { map: true });

      expect(parsedSetCookie.session_id).toEqual({
        name: "session_id",
        value: parsedSetCookie.session_id.value,
        maxAge: session.EXPIRATION_IN_MILLISECONDS / 1000,
        path: "/",
        httpOnly: true,
        sameSite: "Lax",
      });

      const userResponse = await fetch(`${webserver.origin}/api/v1/user`, {
        headers: { Cookie: `session_id=${parsedSetCookie.session_id.value}` },
      });

      expect(userResponse.status).toBe(200);
      expect((await userResponse.json()).id).toBe(responseBody.id);
    });

    test("With used invitation", async () => {
      const usedInvitation = await orchestrator.createInvitation();
      await orchestrator.createUser({ invitation_id: usedInvitation.id });

      const response = await postUser({
        invitation_id: usedInvitation.id,
        username: "segundaconta",
        email: "segundaconta@curso.dev",
        password: "senha123",
      });

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(invalidInvitationError);
      await expect(user.findOneByUsername("segundaconta")).rejects.toThrow(
        "Não encontramos essa pessoa.",
      );
    });

    test("With expired invitation", async () => {
      jest.useFakeTimers({
        now: new Date(Date.now() - invitation.EXPIRATION_IN_MILLISECONDS),
      });
      const expiredInvitation = await orchestrator.createInvitation();
      jest.useRealTimers();

      const response = await postUser({
        invitation_id: expiredInvitation.id,
        username: "convitevencido",
        email: "convitevencido@curso.dev",
        password: "senha123",
      });

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(invalidInvitationError);
    });

    test("With invalid invitation and duplicated `email`", async () => {
      await orchestrator.createUser({ email: "temconta@curso.dev" });

      const response = await postUser({
        invitation_id: "link-cortado",
        username: "curiosa",
        email: "temconta@curso.dev",
        password: "senha123",
      });

      // Sem convite, a resposta não revela que o e-mail tem conta
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(invalidInvitationError);
    });

    test("With duplicated `email`, then fixing it", async () => {
      await orchestrator.createUser({ email: "duplicado@curso.dev" });
      const createdInvitation = await orchestrator.createInvitation();

      const userInputValues = {
        invitation_id: createdInvitation.id,
        username: "emailduplicado",
        email: "Duplicado@curso.dev",
        password: "senha123",
      };

      const response1 = await postUser(userInputValues);

      expect(response1.status).toBe(400);
      expect(await response1.json()).toEqual({
        name: "ValidationError",
        message: "Este e-mail já está em uso.",
        action: "Use outro e-mail ou entre com a conta que já existe.",
        status_code: 400,
      });

      const response2 = await postUser({
        ...userInputValues,
        email: "corrigido@curso.dev",
      });

      expect(response2.status).toBe(201);
    });

    test("With duplicated `username`", async () => {
      await orchestrator.createUser({ username: "nomeduplicado" });
      const createdInvitation = await orchestrator.createInvitation();

      const response = await postUser({
        invitation_id: createdInvitation.id,
        username: "NomeDuplicado",
        email: "nomeduplicado@curso.dev",
        password: "senha123",
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "Este nome de usuário já está em uso.",
        action: "Escolha outro nome de usuário.",
        status_code: 400,
      });

      const invitationInDatabase = await findInvitation(createdInvitation.id);

      expect(invitationInDatabase.used_at).toBeNull();
    });

    test("With two simultaneous requests for the same invitation", async () => {
      const createdInvitation = await orchestrator.createInvitation();

      const responses = await Promise.all(
        ["simultanea1", "simultanea2"].map((username) =>
          postUser({
            invitation_id: createdInvitation.id,
            username,
            email: `${username}@curso.dev`,
            password: "senha123",
          }),
        ),
      );

      const statuses = responses.map((response) => response.status).sort();

      expect(statuses).toEqual([201, 404]);

      const results = await database.query(
        "SELECT id FROM users WHERE username LIKE 'simultanea%';",
      );

      expect(results.rowCount).toBe(1);
    });

    test("With two simultaneous requests for the same `email`", async () => {
      const invitations = [
        await orchestrator.createInvitation(),
        await orchestrator.createInvitation(),
      ];

      const responses = await Promise.all(
        invitations.map((createdInvitation, index) =>
          postUser({
            invitation_id: createdInvitation.id,
            username: `mesmoemail${index}`,
            email: "mesmoemail@curso.dev",
            password: "senha123",
          }),
        ),
      );

      const statuses = responses.map((response) => response.status).sort();

      expect(statuses).toEqual([201, 400]);

      const invitationsInDatabase = await Promise.all(
        invitations.map(({ id }) => findInvitation(id)),
      );
      const unusedInvitations = invitationsInDatabase.filter(
        ({ used_at }) => used_at === null,
      );

      expect(unusedInvitations).toHaveLength(1);
    });

    test.each([
      [{ username: "ab" }, /pelo menos 3/],
      [{ username: "a".repeat(31) }, /no máximo 30/],
      [{ username: "com espaço" }, /letras e números/],
      [{ email: "sem-arroba" }, /não parece válido/],
      [{ password: "1234567" }, /pelo menos 8/],
      [{ password: "a".repeat(73) }, /no máximo 72/],
      [{ password: undefined }, /Falta preencher: senha/],
      [{ invitation_id: undefined }, /Falta preencher: convite/],
      [{ features: ["create:place"] }, /não é aceito: features/],
    ])("With invalid data: %j", async (invalidValues, expectedMessage) => {
      const createdInvitation = await orchestrator.createInvitation();

      const response = await postUser({
        invitation_id: createdInvitation.id,
        username: "dadoinvalido",
        email: "dadoinvalido@curso.dev",
        password: "senha123",
        ...invalidValues,
      });

      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody.name).toBe("ValidationError");
      expect(responseBody.message).toMatch(expectedMessage);

      const invitationInDatabase = await findInvitation(createdInvitation.id);

      expect(invitationInDatabase.used_at).toBeNull();
    });
  });

  describe("Tester", () => {
    test("With valid invitation and valid data", async () => {
      const tester = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(tester);
      const createdInvitation = await orchestrator.createInvitation();

      const response = await postUser(
        {
          invitation_id: createdInvitation.id,
          username: "usuariologado",
          email: "usuariologado@curso.dev",
          password: "senha123",
        },
        sessionObject.token,
      );

      expect(response.status).toBe(403);
    });
  });
});

async function postUser(body, sessionToken = creatorToken) {
  return await fetch(`${webserver.origin}/api/v1/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: `session_id=${sessionToken}`,
    },
    body: JSON.stringify(body),
  });
}

async function findInvitation(id) {
  const results = await database.query({
    text: "SELECT * FROM invitations WHERE id = $1;",
    values: [id],
  });

  return results.rows[0];
}

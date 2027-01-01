import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";

let curatorToken;
let testerToken;
let invitationId;
let reportId;

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();

  const curator = await orchestrator.createCurator();
  curatorToken = (await orchestrator.createSession(curator)).token;

  await orchestrator.createPlace({
    name: "Casa de Farinha",
    opening_note: "Abre às 8h",
  });
});

describe("Use case: beta flow", () => {
  test("Curator invites", async () => {
    const response = await send("POST", "/invitations", {}, curatorToken);

    expect(response.status).toBe(201);
    invitationId = (await response.json()).id;
  });

  test("Person creates the account and is already in", async () => {
    const response = await send("POST", "/users", {
      invitation_id: invitationId,
      username: "convidada",
      email: "convidada@example.com",
      password: "senhasegura",
    });

    expect(response.status).toBe(201);
    testerToken = response.headers
      .get("set-cookie")
      .match(/session_id=([^;]+)/)[1];

    const user = await send("GET", "/user", undefined, testerToken);
    expect((await user.json()).username).toBe("convidada");
  });

  test("Person finds a place", async () => {
    const response = await send(
      "GET",
      "/places?q=farinha",
      undefined,
      testerToken,
    );

    expect((await response.json()).map(({ slug }) => slug)).toEqual([
      "casa-de-farinha",
    ]);
  });

  test("Person reports wrong data, and nothing changes", async () => {
    const response = await send(
      "POST",
      "/reports",
      {
        kind: "wrong_data",
        message: "Agora abre às 9h",
        place_slug: "casa-de-farinha",
      },
      testerToken,
    );

    expect(response.status).toBe(201);
    expect(await getOpeningNote()).toBe("Abre às 8h");
  });

  test("Curator reads, fixes and resolves", async () => {
    const open = await send("GET", "/reports", undefined, curatorToken);
    const [report] = await open.json();
    reportId = report.id;

    expect(report).toMatchObject({
      username: "convidada",
      place: { slug: "casa-de-farinha" },
    });

    const fixed = await send(
      "PATCH",
      `/places/${report.place.slug}`,
      { opening_note: "Abre às 9h" },
      curatorToken,
    );
    expect(fixed.status).toBe(200);

    const resolved = await send(
      "PATCH",
      `/reports/${reportId}`,
      { resolved: true },
      curatorToken,
    );
    expect(resolved.status).toBe(200);

    const remaining = await send("GET", "/reports", undefined, curatorToken);
    expect(await remaining.json()).toEqual([]);
    expect(await getOpeningNote()).toBe("Abre às 9h");
  });
});

async function getOpeningNote() {
  const response = await send(
    "GET",
    "/places/casa-de-farinha",
    undefined,
    testerToken,
  );
  return (await response.json()).opening_note;
}

async function send(method, path, body, sessionToken) {
  return await fetch(`${webserver.origin}/api/v1${path}`, {
    method,
    headers: {
      ...(body && { "Content-Type": "application/json" }),
      ...(sessionToken && { Cookie: `session_id=${sessionToken}` }),
    },
    body: body && JSON.stringify(body),
  });
}

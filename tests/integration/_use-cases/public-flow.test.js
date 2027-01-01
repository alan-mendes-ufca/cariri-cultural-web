import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";

let curatorToken;
let testerToken;
let reportId;

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();

  const tester = await orchestrator.createUser({ username: "testadora" });
  testerToken = (await orchestrator.createSession(tester)).token;

  const curator = await orchestrator.createCurator();
  curatorToken = (await orchestrator.createSession(curator)).token;

  await orchestrator.createPlace({
    name: "Casa de Farinha",
    opening_note: "Abre às 8h",
  });
});

describe("Use case: public flow", () => {
  test("Visitor finds a place without an account", async () => {
    const response = await send("GET", "/places?q=farinha");

    expect((await response.json()).map(({ slug }) => slug)).toEqual([
      "casa-de-farinha",
    ]);
    expect(await getOpeningNote()).toBe("Abre às 8h");
  });

  test("Visitor cannot change anything", async () => {
    const attempts = await Promise.all([
      send("PATCH", "/places/casa-de-farinha", { opening_note: "Outra" }),
      send("POST", "/places", { name: "Novo" }),
      send("POST", "/reports", { kind: "feedback", message: "Oi" }),
      send("POST", "/invitations", {}),
    ]);

    expect(attempts.map(({ status }) => status)).toEqual([403, 403, 403, 403]);
  });

  test("Tester reports wrong data, and nothing changes", async () => {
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
      username: "testadora",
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
  const response = await send("GET", "/places/casa-de-farinha");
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

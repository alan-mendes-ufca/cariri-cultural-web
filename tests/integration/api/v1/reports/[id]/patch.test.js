import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";
import report from "models/report.js";

let testerToken;
let curatorToken;

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();

  const tester = await orchestrator.createUser();
  testerToken = (await orchestrator.createSession(tester)).token;

  const curator = await orchestrator.createCurator();
  curatorToken = (await orchestrator.createSession(curator)).token;
});

describe("PATCH /api/v1/reports/[id]", () => {
  test("Anonymous user and tester", async () => {
    const { id } = await report.create({ kind: "feedback", message: "Oi" });

    expect((await patchReport(id, { resolved: true })).status).toBe(403);
    expect(
      (await patchReport(id, { resolved: true }, testerToken)).status,
    ).toBe(403);
  });

  test("Curator resolving twice", async () => {
    const { id } = await report.create({ kind: "feedback", message: "Oi" });

    const first = await patchReport(id, { resolved: true }, curatorToken);
    expect(first.status).toBe(200);
    const { resolved_at } = await first.json();
    expect(Date.parse(resolved_at)).not.toBeNaN();

    const second = await patchReport(id, { resolved: true }, curatorToken);
    expect((await second.json()).resolved_at).toBe(resolved_at);
  });

  test("Curator with invalid data and nonexistent report", async () => {
    const { id } = await report.create({ kind: "feedback", message: "Oi" });
    const unknownId = "11111111-1111-4111-8111-111111111111";
    const body = { resolved: true };

    expect((await patchReport(id, {}, curatorToken)).status).toBe(400);
    expect((await patchReport(unknownId, body, curatorToken)).status).toBe(404);
    expect((await patchReport("cortado", body, curatorToken)).status).toBe(404);
  });
});

async function patchReport(id, body, sessionToken) {
  return await fetch(`${webserver.origin}/api/v1/reports/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(sessionToken && { Cookie: `session_id=${sessionToken}` }),
    },
    body: JSON.stringify(body),
  });
}

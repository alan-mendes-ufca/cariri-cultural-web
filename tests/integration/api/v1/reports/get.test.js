import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";
import report from "models/report.js";
import user from "models/user.js";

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

describe("GET /api/v1/reports", () => {
  test("Anonymous user and tester", async () => {
    expect((await getReports()).status).toBe(403);
    expect((await getReports(testerToken)).status).toBe(403);
  });

  test("Curator, with open reports from oldest to newest", async () => {
    const author = await orchestrator.createUser({ username: "autora" });
    const message = "Um relato";
    const first = await report.create({
      user_id: author.id,
      kind: "feedback",
      message,
    });
    const resolved = await report.create({
      user_id: author.id,
      kind: "feedback",
      message,
    });
    const last = await report.create({
      user_id: author.id,
      kind: "missing_place",
      message,
    });
    await report.resolve(resolved.id);

    const response = await getReports(curatorToken);

    expect(response.status).toBe(200);

    const responseBody = await response.json();
    expect(responseBody.map(({ id }) => id)).toEqual([first.id, last.id]);
    expect(responseBody[0]).toEqual({
      id: first.id,
      kind: "feedback",
      message,
      username: (await user.findOneById(author.id)).username,
      place: null,
      event: null,
      created_at: first.created_at.toISOString(),
      resolved_at: null,
    });
  });
});

async function getReports(sessionToken) {
  return await fetch(`${webserver.origin}/api/v1/reports`, {
    headers: sessionToken ? { Cookie: `session_id=${sessionToken}` } : {},
  });
}

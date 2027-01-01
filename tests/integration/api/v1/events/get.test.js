import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";
import event from "models/event.js";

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

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

describe("GET /api/v1/events", () => {
  beforeEach(async () => {
    await orchestrator.clearDatabase();
    await orchestrator.runPendingMigrations();

    const tester = await orchestrator.createUser();
    testerToken = (await orchestrator.createSession(tester)).token;

    const curator = await orchestrator.createCurator();
    curatorToken = (await orchestrator.createSession(curator)).token;
  });

  test("Anonymous user", async () => {
    const published = await orchestrator.createEvent();
    await orchestrator.createEvent({ published_at: null });

    const response = await getEvents();

    expect(response.status).toBe(200);
    expect((await response.json()).map(({ slug }) => slug)).toEqual([
      published.slug,
    ]);
    expect((await getEvents("?unpublished=true")).status).toBe(403);
  });

  test("Empty list", async () => {
    const response = await getEvents("", testerToken);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });

  test("Default period, without over, distant and draft events", async () => {
    const createdPlace = await orchestrator.createPlace({
      name: "Teatro",
      city: "Barbalha",
    });
    const startsAt = new Date(Date.now() + DAY);
    await orchestrator.createEvent({
      title: "Amanhã",
      place_slug: createdPlace.slug,
      city: null,
      address: null,
      starts_at: startsAt,
    });
    await orchestrator.createEvent({
      title: "Já em cartaz",
      starts_at: new Date(Date.now() - 5 * DAY),
      ends_at: new Date(Date.now() + 5 * DAY),
    });
    await orchestrator.createEvent({
      title: "Encerrado",
      starts_at: new Date(Date.now() - 2 * HOUR),
      ends_at: new Date(Date.now() - HOUR),
    });
    await orchestrator.createEvent({
      title: "Distante",
      starts_at: new Date(Date.now() + 40 * DAY),
    });
    await orchestrator.createEvent({ title: "Rascunho", published_at: null });

    const responseBody = await (await getEvents("", testerToken)).json();

    expect(responseBody.map(({ title }) => title)).toEqual([
      "Já em cartaz",
      "Amanhã",
    ]);
    expect(responseBody[1]).toEqual({
      slug: "amanha",
      title: "Amanhã",
      summary: "O que é e por que ir",
      city: "Barbalha",
      starts_at: startsAt.toISOString(),
      ends_at: null,
      price_level: null,
      price_note: null,
      photo: null,
      place: { slug: "teatro", name: "Teatro" },
    });

    const filtered = await getEvents("?city=Barbalha", testerToken);
    expect((await filtered.json()).map(({ title }) => title)).toEqual([
      "Amanhã",
    ]);
  });

  test("Period in Fortaleza, with both dates included", async () => {
    // 23h30 do dia 10 em Fortaleza já é dia 11 em UTC
    await orchestrator.createEvent({
      title: "Fim do dia 10",
      starts_at: "2099-03-10T23:30:00-03:00",
    });
    await orchestrator.createEvent({
      title: "Início do dia 11",
      starts_at: "2099-03-11T00:00:00-03:00",
    });
    await orchestrator.createEvent({
      title: "Vários dias",
      starts_at: "2099-03-08T18:00:00-03:00",
      ends_at: "2099-03-12T22:00:00-03:00",
    });

    const day10 = await getEvents(
      "?from=2099-03-10&to=2099-03-10",
      testerToken,
    );
    expect((await day10.json()).map(({ title }) => title)).toEqual([
      "Vários dias",
      "Fim do dia 10",
    ]);

    const day11 = await getEvents(
      "?from=2099-03-11&to=2099-03-11",
      testerToken,
    );
    expect((await day11.json()).map(({ title }) => title)).toEqual([
      "Vários dias",
      "Início do dia 11",
    ]);
  });

  test("Without `ends_at`, until the end of the day in Fortaleza", async () => {
    await orchestrator.createEvent({
      title: "Sem término",
      starts_at: "2099-03-10T20:00:00-03:00",
    });

    const before = await event.findAllInPeriod(
      {},
      new Date("2099-03-10T23:59:00-03:00"),
    );
    const after = await event.findAllInPeriod(
      {},
      new Date("2099-03-11T00:00:00-03:00"),
    );

    expect(before).toHaveLength(1);
    expect(after).toHaveLength(0);
  });

  test("Drafts", async () => {
    await orchestrator.createEvent({
      title: "Rascunho antigo",
      starts_at: "2020-01-01T20:00:00-03:00",
      published_at: null,
      source: null,
    });

    expect((await getEvents("?unpublished=true", testerToken)).status).toBe(
      403,
    );

    const response = await getEvents("?unpublished=true", curatorToken);
    expect(await response.json()).toEqual([
      expect.objectContaining({
        title: "Rascunho antigo",
        published_at: null,
        missing_required_fields: ["source"],
      }),
    ]);
  });

  test.each([
    ["?from=ontem"],
    ["?to=2026-02-30"],
    ["?from=2099-03-11&to=2099-03-10"],
    ["?city=Fortaleza"],
  ])("With invalid filter: %s", async (query) => {
    expect((await getEvents(query, testerToken)).status).toBe(400);
  });
});

async function getEvents(query = "", sessionToken) {
  return await fetch(`${webserver.origin}/api/v1/events${query}`, {
    headers: sessionToken ? { Cookie: `session_id=${sessionToken}` } : {},
  });
}

import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";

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

describe("GET /api/v1/events/[slug]", () => {
  test("Anonymous user", async () => {
    const { slug } = await orchestrator.createEvent();
    const draft = await orchestrator.createEvent({ published_at: null });

    expect((await getEvent(slug)).status).toBe(200);
    expect((await getEvent(draft.slug)).status).toBe(404);
  });

  test("Event that is over", async () => {
    const { slug } = await orchestrator.createEvent({
      starts_at: "2020-01-01T20:00:00-03:00",
    });
    const response = await getEvent(slug, testerToken);

    expect(response.status).toBe(200);

    const responseBody = await response.json();
    expect(responseBody.is_over).toBe(true);
    expect(responseBody).not.toHaveProperty("updated_by");
    expect(responseBody).not.toHaveProperty("place_id");
  });

  test("Draft and nonexistent event", async () => {
    const draft = await orchestrator.createEvent({ published_at: null });

    expect((await getEvent(draft.slug, testerToken)).status).toBe(404);
    expect((await getEvent("nao-existe", testerToken)).status).toBe(404);
    expect((await getEvent(draft.slug, curatorToken)).status).toBe(200);
  });

  test("At a place that became a draft", async () => {
    const { slug: placeSlug } = await orchestrator.createPlace();
    const { slug } = await orchestrator.createEvent({ place_slug: placeSlug });

    await fetch(`${webserver.origin}/api/v1/places/${placeSlug}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Cookie: `session_id=${curatorToken}`,
      },
      body: JSON.stringify({ published: false }),
    });

    const asTester = await (await getEvent(slug, testerToken)).json();
    const asCurator = await (await getEvent(slug, curatorToken)).json();

    expect(asTester.place).toBeNull();
    expect(asCurator.place.slug).toBe(placeSlug);
  });

  test("Upcoming events in the place", async () => {
    const { slug: placeSlug } = await orchestrator.createPlace();
    await orchestrator.createEvent({ title: "Vem aí", place_slug: placeSlug });
    await orchestrator.createEvent({
      place_slug: placeSlug,
      starts_at: "2020-01-01T20:00:00-03:00",
    });
    await orchestrator.createEvent({
      place_slug: placeSlug,
      published_at: null,
    });

    const response = await fetch(
      `${webserver.origin}/api/v1/places/${placeSlug}`,
      { headers: { Cookie: `session_id=${testerToken}` } },
    );
    const { upcoming_events } = await response.json();

    expect(upcoming_events.map(({ title }) => title)).toEqual(["Vem aí"]);
  });
});

async function getEvent(slug, sessionToken) {
  return await fetch(`${webserver.origin}/api/v1/events/${slug}`, {
    headers: sessionToken ? { Cookie: `session_id=${sessionToken}` } : {},
  });
}

import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";

let testerToken;

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();

  const tester = await orchestrator.createUser();
  testerToken = (await orchestrator.createSession(tester)).token;
});

describe("POST /api/v1/reports", () => {
  test("Anonymous user", async () => {
    const response = await postReport({ kind: "feedback", message: "Oi" });
    expect(response.status).toBe(403);
  });

  describe("Tester", () => {
    test("Wrong data in a place and in an event", async () => {
      const createdPlace = await orchestrator.createPlace();
      const createdEvent = await orchestrator.createEvent();

      const placeResponse = await postReport(
        {
          kind: "wrong_data",
          message: "  Fecha às 17h ",
          place_slug: createdPlace.slug,
        },
        testerToken,
      );
      expect(placeResponse.status).toBe(201);
      expect(await placeResponse.json()).toMatchObject({
        kind: "wrong_data",
        message: "Fecha às 17h",
        place: { slug: createdPlace.slug, name: createdPlace.name },
        event: null,
        resolved_at: null,
      });

      const eventResponse = await postReport(
        {
          kind: "wrong_data",
          message: "Foi adiado",
          event_slug: createdEvent.slug,
        },
        testerToken,
      );
      expect(eventResponse.status).toBe(201);
      expect((await eventResponse.json()).event).toEqual({
        slug: createdEvent.slug,
        title: createdEvent.title,
      });
    });

    test.each([["missing_place"], ["feedback"]])("%s", async (kind) => {
      const response = await postReport(
        { kind, message: "Casa de farinha" },
        testerToken,
      );

      expect(response.status).toBe(201);
    });

    test("Missing, exceeding and unexpected target", async () => {
      const place = await orchestrator.createPlace();
      const event = await orchestrator.createEvent();
      const message = "Algo errado";

      const bodies = [
        { kind: "wrong_data", message },
        {
          kind: "wrong_data",
          message,
          place_slug: place.slug,
          event_slug: event.slug,
        },
        { kind: "feedback", message, place_slug: place.slug },
      ];

      for (const body of bodies) {
        expect((await postReport(body, testerToken)).status).toBe(400);
      }
    });

    test("Draft as target", async () => {
      const draftPlace = await orchestrator.createPlace({ published_at: null });
      const draftEvent = await orchestrator.createEvent({ published_at: null });
      const report = { kind: "wrong_data", message: "Algo errado" };

      const placeResponse = await postReport(
        { ...report, place_slug: draftPlace.slug },
        testerToken,
      );
      const eventResponse = await postReport(
        { ...report, event_slug: draftEvent.slug },
        testerToken,
      );

      expect(placeResponse.status).toBe(404);
      expect(eventResponse.status).toBe(404);
    });

    test.each([
      [{ kind: "feedback", message: "   " }],
      [{ kind: "feedback", message: "a".repeat(1001) }],
      [{ kind: "elogio", message: "Oi" }],
      [{ message: "Oi" }],
    ])("With invalid data", async (body) => {
      expect((await postReport(body, testerToken)).status).toBe(400);
    });
  });
});

async function postReport(body, sessionToken) {
  return await fetch(`${webserver.origin}/api/v1/reports`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(sessionToken && { Cookie: `session_id=${sessionToken}` }),
    },
    body: JSON.stringify(body),
  });
}

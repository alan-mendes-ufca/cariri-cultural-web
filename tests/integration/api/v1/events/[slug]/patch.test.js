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

describe("PATCH /api/v1/events/[slug]", () => {
  test("Anonymous user and tester", async () => {
    const { slug } = await orchestrator.createEvent();

    expect((await patchEvent(slug, { summary: "Outro" })).status).toBe(403);
    expect(
      (await patchEvent(slug, { summary: "Outro" }, testerToken)).status,
    ).toBe(403);
  });

  describe("Curator", () => {
    test("Editing, unpublishing and publishing", async () => {
      const { slug } = await orchestrator.createEvent({ title: "Festa" });

      const edited = await patchEvent(
        slug,
        { title: "Festa da Praça" },
        curatorToken,
      );
      expect(edited.status).toBe(200);
      expect(await edited.json()).toMatchObject({
        slug: "festa",
        title: "Festa da Praça",
        address: "Praça de teste, Centro",
      });

      const unpublished = await patchEvent(
        slug,
        { published: false },
        curatorToken,
      );
      expect((await unpublished.json()).published_at).toBeNull();

      const published = await patchEvent(
        slug,
        { published: true },
        curatorToken,
      );
      expect((await published.json()).published_at).not.toBeNull();
    });

    test("Keeping the place, then replacing it with an address", async () => {
      const createdPlace = await orchestrator.createPlace({ city: "Jardim" });
      const { slug } = await orchestrator.createEvent({
        place_slug: createdPlace.slug,
        address: null,
      });

      const edited = await patchEvent(slug, { price_level: 0 }, curatorToken);
      expect((await edited.json()).place.slug).toBe(createdPlace.slug);

      const withoutPlace = await patchEvent(
        slug,
        { place_slug: null },
        curatorToken,
      );
      expect(withoutPlace.status).toBe(400);

      const withAddress = await patchEvent(
        slug,
        { place_slug: null, address: "Rua Nova, 2" },
        curatorToken,
      );
      expect(await withAddress.json()).toMatchObject({
        place: null,
        city: "Jardim",
        address: "Rua Nova, 2",
      });
    });

    test("With the end before the current start", async () => {
      const { slug } = await orchestrator.createEvent();
      const response = await patchEvent(
        slug,
        { ends_at: "2020-01-01T20:00:00-03:00" },
        curatorToken,
      );

      expect(response.status).toBe(400);
      expect((await response.json()).message).toBe(
        "O término precisa ser depois do início.",
      );
    });

    test("With nonexistent event", async () => {
      const response = await patchEvent(
        "nao-existe",
        { summary: "A" },
        curatorToken,
      );

      expect(response.status).toBe(404);
    });
  });
});

async function patchEvent(slug, body, sessionToken) {
  return await fetch(`${webserver.origin}/api/v1/events/${slug}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(sessionToken && { Cookie: `session_id=${sessionToken}` }),
    },
    body: JSON.stringify(body),
  });
}

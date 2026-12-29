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

describe("PATCH /api/v1/places/[slug]", () => {
  test("Anonymous user and tester", async () => {
    const { slug } = await orchestrator.createPlace();

    expect((await patchPlace(slug, { summary: "Outro" })).status).toBe(403);
    expect(
      (await patchPlace(slug, { summary: "Outro" }, testerToken)).status,
    ).toBe(403);
  });

  describe("Curator", () => {
    test("Publishing with the minimum, then unpublishing", async () => {
      const { slug } = await orchestrator.createPlace({ published_at: null });

      const published = await patchPlace(
        slug,
        { published: true },
        curatorToken,
      );
      expect(published.status).toBe(200);
      const { published_at } = await published.json();
      expect(Date.parse(published_at)).not.toBeNaN();
      expect((await getPlace(slug, testerToken)).status).toBe(200);

      // Editar não muda a data de publicação
      const edited = await patchPlace(slug, { price_level: 0 }, curatorToken);
      expect(await edited.json()).toMatchObject({
        published_at,
        price_level: 0,
      });

      const unpublished = await patchPlace(
        slug,
        { published: false },
        curatorToken,
      );
      expect((await unpublished.json()).published_at).toBeNull();
      expect((await getPlace(slug, testerToken)).status).toBe(404);
    });

    test("Publishing with missing data", async () => {
      const { slug } = await orchestrator.createPlace({
        published_at: null,
        address: null,
        source: null,
      });

      const response = await patchPlace(
        slug,
        { published: true },
        curatorToken,
      );

      expect(response.status).toBe(400);
      expect((await response.json()).message).toBe(
        "Faltam dados para publicar: endereço, fonte.",
      );
      expect((await getPlace(slug, testerToken)).status).toBe(404);
    });

    test.each([["address"], ["source"], ["summary"], ["verified_at"]])(
      "Erasing `%s` from a published place",
      async (field) => {
        const createdPlace = await orchestrator.createPlace();
        const { slug } = createdPlace;

        const response = await patchPlace(slug, { [field]: "" }, curatorToken);

        expect(response.status).toBe(400);
        expect((await (await getPlace(slug, testerToken)).json())[field]).toBe(
          createdPlace[field],
        );
      },
    );

    test("Keeping what was not sent and erasing what was sent empty", async () => {
      const { slug } = await orchestrator.createPlace({
        name: "Nome antigo",
        phone: "(88) 3532-0000",
        keywords: ["museu"],
        opening_hours: [{ weekday: 1, opens: "08:00", closes: "12:00" }],
      });

      const response = await patchPlace(
        slug,
        { name: "Nome novo", opening_hours: [] },
        curatorToken,
      );

      expect(await response.json()).toMatchObject({
        slug: "nome-antigo",
        name: "Nome novo",
        phone: "(88) 3532-0000",
        keywords: ["museu"],
        opening_hours: null,
      });
    });

    test("With only one coordinate", async () => {
      const { slug } = await orchestrator.createPlace();
      const response = await patchPlace(slug, { latitude: -7.2 }, curatorToken);

      expect(response.status).toBe(400);
    });

    test("Without data and with nonexistent place", async () => {
      const { slug } = await orchestrator.createPlace();

      expect((await patchPlace(slug, {}, curatorToken)).status).toBe(400);
      expect(
        (await patchPlace("nao-existe", { summary: "A" }, curatorToken)).status,
      ).toBe(404);
    });
  });
});

async function getPlace(slug, sessionToken) {
  return await fetch(`${webserver.origin}/api/v1/places/${slug}`, {
    headers: { Cookie: `session_id=${sessionToken}` },
  });
}

async function patchPlace(slug, body, sessionToken) {
  return await fetch(`${webserver.origin}/api/v1/places/${slug}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(sessionToken && { Cookie: `session_id=${sessionToken}` }),
    },
    body: JSON.stringify(body),
  });
}

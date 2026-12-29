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

const minimum = {
  title: "Noite de Reisado",
  city: "Crato",
  starts_at: "2099-01-06T19:00:00-03:00",
};
const publishable = {
  ...minimum,
  summary: "Grupos de reisado na praça",
  address: "Praça da Sé, Centro",
  source: "Instagram da prefeitura",
  verified_at: "2026-12-01",
  published: true,
};

describe("POST /api/v1/events", () => {
  test("Anonymous user and tester", async () => {
    expect((await postEvent(minimum)).status).toBe(403);
    expect((await postEvent(minimum, testerToken)).status).toBe(403);
  });

  describe("Curator", () => {
    test("Draft by default", async () => {
      const response = await postEvent(minimum, curatorToken);

      expect(response.status).toBe(201);
      expect(await response.json()).toEqual({
        slug: "noite-de-reisado",
        title: "Noite de Reisado",
        summary: null,
        city: "Crato",
        starts_at: "2099-01-06T22:00:00.000Z",
        ends_at: null,
        price_level: null,
        price_note: null,
        photo: null,
        place: null,
        address: null,
        description: null,
        link_url: null,
        photos: [],
        source: null,
        verified_at: null,
        published_at: null,
        is_over: false,
        is_outdated: false,
      });
    });

    test("Published at a place, which defines the city", async () => {
      const createdPlace = await orchestrator.createPlace({ city: "Jardim" });

      const response = await postEvent(
        { ...publishable, address: "", place_slug: createdPlace.slug },
        curatorToken,
      );

      expect(response.status).toBe(201);
      expect(await response.json()).toMatchObject({
        city: "Jardim",
        place: { slug: createdPlace.slug, name: createdPlace.name },
      });
    });

    test("Publishing without place and address", async () => {
      const response = await postEvent(
        { ...publishable, address: "" },
        curatorToken,
      );

      expect(response.status).toBe(400);
      expect((await response.json()).message).toBe(
        "Faltam dados para publicar: lugar publicado ou endereço.",
      );
    });

    test("Publishing at a draft place", async () => {
      const draft = await orchestrator.createPlace({ published_at: null });
      const response = await postEvent(
        { ...publishable, address: "", place_slug: draft.slug },
        curatorToken,
      );

      expect(response.status).toBe(400);
    });

    test("With nonexistent place", async () => {
      const response = await postEvent(
        { ...minimum, place_slug: "nao-existe" },
        curatorToken,
      );

      expect(response.status).toBe(404);
    });

    test("Without city and place", async () => {
      const { title, starts_at } = minimum;
      const response = await postEvent({ title, starts_at }, curatorToken);

      expect(response.status).toBe(400);
      expect((await response.json()).message).toBe("Falta preencher: cidade.");
    });

    test.each([
      ["title", ""],
      ["starts_at", null],
      ["starts_at", "2099-01-06T19:00"],
      ["ends_at", "2099-01-06T19:00:00-03:00"],
      ["ends_at", "2099-01-05T19:00:00-03:00"],
      ["link_url", "javascript:alert(1)"],
      ["price_level", 9],
      ["verified_at", "2999-01-01"],
      ["place_id", "1"],
    ])("With invalid `%s`: %j", async (field, value) => {
      const response = await postEvent(
        { ...minimum, [field]: value },
        curatorToken,
      );

      expect(response.status).toBe(400);
    });
  });
});

async function postEvent(body, sessionToken) {
  return await fetch(`${webserver.origin}/api/v1/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(sessionToken && { Cookie: `session_id=${sessionToken}` }),
    },
    body: JSON.stringify(body),
  });
}

import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";

let testerToken;
let curator;
let curatorToken;

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();

  const tester = await orchestrator.createUser();
  testerToken = (await orchestrator.createSession(tester)).token;

  curator = await orchestrator.createCurator();
  curatorToken = (await orchestrator.createSession(curator)).token;
});

const placeNotFoundError = {
  name: "NotFoundError",
  message: "Não encontramos este lugar.",
  action: "Confira o endereço ou volte para a lista de lugares.",
  status_code: 404,
};

describe("GET /api/v1/places/[slug]", () => {
  describe("Anonymous user", () => {
    test("With published place", async () => {
      const createdPlace = await orchestrator.createPlace();

      const response = await getPlace(createdPlace.slug);

      expect(response.status).toBe(200);
      expect((await response.json()).slug).toBe(createdPlace.slug);
    });

    test("With draft", async () => {
      const draft = await orchestrator.createPlace({ published_at: null });

      const response = await getPlace(draft.slug);

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(placeNotFoundError);
    });
  });

  describe("Tester", () => {
    test("With complete place", async () => {
      const placeValues = {
        name: "Restaurante Completo",
        category: "comida",
        city: "Barbalha",
        summary: "Comida regional",
        address: "Rua da Matriz, 10, Centro",
        source: "Telefone, com a recepção",
        verified_at: "2020-01-31",
        description: "Aberto desde 1980",
        latitude: -7.305123,
        longitude: -39.302456,
        phone: "(88) 3532-0000",
        whatsapp: "(88) 99999-0000",
        instagram: "@completo",
        website: "https://example.com",
        opening_hours: [{ weekday: 1, opens: "11:00", closes: "15:00" }],
        opening_note: "Fecha em feriados",
        closed_note: "Em reforma",
        price_level: 1,
        price_note: "Prato feito R$ 20",
        service_format: "mesa",
        menu_url: "https://example.com/cardapio",
        rules: "Aceita animais",
        accessibility: "Rampa na entrada",
        safety: "Estacionamento iluminado",
        keywords: ["baião", "regional"],
        photos: [{ path: "/photos/completo.jpg", alt: "Fachada" }],
      };
      const createdPlace = await orchestrator.createPlace({
        ...placeValues,
        updated_by: curator.id,
      });

      const response = await getPlace(createdPlace.slug, testerToken);

      expect(response.status).toBe(200);

      // `toEqual` garante que `updated_by` não sai
      expect(await response.json()).toEqual({
        ...placeValues,
        slug: "restaurante-completo",
        published_at: createdPlace.published_at.toISOString(),
        open_status: { status: "closed", changes_at: null },
        missing_fields: [],
        is_outdated: true,
        upcoming_events: [],
      });
    });

    test("With only the minimum", async () => {
      const createdPlace = await orchestrator.createPlace({ name: "Mínimo" });

      const response = await getPlace(createdPlace.slug, testerToken);

      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        slug: "minimo",
        price_level: null,
        opening_hours: null,
        latitude: null,
        photos: [],
        open_status: { status: "unknown", changes_at: null },
        missing_fields: [
          "opening_hours",
          "price",
          "contact",
          "accessibility",
          "photos",
        ],
      });
    });

    test("With repeated names", async () => {
      const places = [
        await orchestrator.createPlace({ name: "Café Central" }),
        await orchestrator.createPlace({ name: "Café Central" }),
        await orchestrator.createPlace({ name: "Cafe central" }),
      ];

      expect(places.map(({ slug }) => slug)).toEqual([
        "cafe-central",
        "cafe-central-2",
        "cafe-central-3",
      ]);
    });

    test("With nonexistent place", async () => {
      const response = await getPlace("nao-existe", testerToken);

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(placeNotFoundError);
    });

    test("With draft", async () => {
      const draft = await orchestrator.createPlace({ published_at: null });

      const response = await getPlace(draft.slug, testerToken);

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(placeNotFoundError);
    });
  });

  describe("Curator", () => {
    test("With draft", async () => {
      const draft = await orchestrator.createPlace({ published_at: null });

      const response = await getPlace(draft.slug, curatorToken);

      expect(response.status).toBe(200);
      expect((await response.json()).published_at).toBeNull();
    });
  });
});

async function getPlace(slug, sessionToken) {
  return await fetch(`${webserver.origin}/api/v1/places/${slug}`, {
    headers: sessionToken ? { Cookie: `session_id=${sessionToken}` } : {},
  });
}

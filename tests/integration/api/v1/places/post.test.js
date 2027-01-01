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
  name: "Museu de Teste",
  category: "cultura",
  city: "Crato",
};

describe("POST /api/v1/places", () => {
  test("Anonymous user", async () => {
    expect((await postPlace(minimum)).status).toBe(403);
  });

  test("Tester", async () => {
    expect((await postPlace(minimum, testerToken)).status).toBe(403);
  });

  describe("Curator", () => {
    test("Draft by default", async () => {
      const response = await postPlace(minimum, curatorToken);

      expect(response.status).toBe(201);
      expect(await response.json()).toMatchObject({
        slug: "museu-de-teste",
        published_at: null,
        summary: null,
        opening_hours: null,
        photos: [],
        upcoming_events: [],
      });
    });

    test("With photo focus", async () => {
      const photo = { path: "/photos/a.jpg", alt: "Torre", focus: "top" };
      const response = await postPlace(
        { ...minimum, photos: [photo] },
        curatorToken,
      );

      expect(response.status).toBe(201);
      expect((await response.json()).photos).toEqual([photo]);
    });

    test("Same name and different addresses", async () => {
      const values = { name: "Café Central", category: "comida" };
      const first = await postPlace(
        { ...values, city: "Crato", address: "Rua A, 1" },
        curatorToken,
      );
      const second = await postPlace(
        { ...values, city: "Barbalha", address: "Rua B, 2" },
        curatorToken,
      );

      expect((await first.json()).slug).toBe("cafe-central");
      expect((await second.json()).slug).toBe("cafe-central-2");
    });

    test("Publishing without the minimum", async () => {
      const response = await postPlace(
        { ...minimum, summary: "Um museu", published: true },
        curatorToken,
      );

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message:
          "Faltam dados para publicar: endereço, fonte, data de verificação.",
        action: "Preencha os campos indicados e publique novamente.",
        status_code: 400,
      });
    });

    test("With empty text and food fields outside `comida`", async () => {
      const response = await postPlace(
        {
          ...minimum,
          phone: "",
          menu_url: "https://example.com/cardapio",
          service_format: "mesa",
        },
        curatorToken,
      );

      expect(await response.json()).toMatchObject({
        phone: null,
        menu_url: null,
        service_format: null,
      });
    });

    test.each([
      ["name", ""],
      ["name", "a".repeat(121)],
      ["category", "praia"],
      ["city", "Fortaleza"],
      ["summary", "a".repeat(201)],
      ["verified_at", "2999-01-01"],
      ["verified_at", "2026-02-30"],
      ["latitude", 91],
      ["latitude", -7.2],
      ["phone", "ligue já"],
      ["instagram", "javascript:alert(1)"],
      ["website", "javascript:alert(1)"],
      ["price_level", 4],
      ["price_level", 1.5],
      ["service_format", "delivery"],
      ["menu_url", "cardapio"],
      ["opening_hours", [{ weekday: 7, opens: "08:00", closes: "12:00" }]],
      ["opening_hours", [{ weekday: 1, opens: "8h", closes: "12:00" }]],
      ["opening_hours", [{ weekday: 1, opens: "08:00" }]],
      ["photos", [{ path: "https://example.com/a.jpg", alt: "Fachada" }]],
      ["photos", [{ path: "/photos/a.jpg" }]],
      ["photos", [{ path: "/photos/a.jpg", alt: "Fachada", focus: "middle" }]],
      ["published_at", "2026-01-01"],
      ["updated_by", "outra-pessoa"],
    ])("With invalid `%s`: %j", async (field, value) => {
      const response = await postPlace(
        { ...minimum, [field]: value },
        curatorToken,
      );

      expect(response.status).toBe(400);
      expect((await response.json()).name).toBe("ValidationError");
    });
  });
});

async function postPlace(body, sessionToken) {
  return await fetch(`${webserver.origin}/api/v1/places`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(sessionToken && { Cookie: `session_id=${sessionToken}` }),
    },
    body: JSON.stringify(body),
  });
}

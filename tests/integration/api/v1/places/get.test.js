import database from "infra/database.js";
import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";

const allDay = [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
  weekday,
  opens: "00:00",
  closes: "00:00",
}));

const cover = {
  path: "/photos/horto-1.jpg",
  alt: "Estátua vista da base",
  credit: "Autoria",
  license: "CC BY-SA 4.0",
  source_url: "https://commons.wikimedia.org/",
};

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

describe("GET /api/v1/places", () => {
  describe("Anonymous user", () => {
    test("Listing places, without drafts", async () => {
      const published = await orchestrator.createPlace();
      await orchestrator.createPlace({ published_at: null });

      const response = await fetch(`${webserver.origin}/api/v1/places`);

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.map(({ slug }) => slug)).toEqual([published.slug]);
      expect(responseBody[0]).not.toHaveProperty("missing_fields");

      await database.query("DELETE FROM places;");
    });

    test("With `unpublished=true`", async () => {
      const response = await fetch(
        `${webserver.origin}/api/v1/places?unpublished=true`,
      );

      expect(response.status).toBe(403);
    });
  });

  describe("Tester", () => {
    test("Without places", async () => {
      const response = await getPlaces("", testerToken);

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual([]);
    });

    describe("With places", () => {
      beforeAll(async () => {
        await orchestrator.createPlace({
          name: "Estátua do Padre Cícero (Colina do Horto)",
          category: "fe",
          city: "Juazeiro do Norte",
          summary: "Mirante e devoção",
          price_level: 0,
          opening_hours: allDay,
          photos: [cover, { ...cover, path: "/photos/horto-2.jpg" }],
        });
        await orchestrator.createPlace({
          name: "Água na Boca",
          category: "comida",
          city: "Crato",
          summary: "Almoço 100% caseiro",
          price_level: 2,
          closed_note: "Em reforma",
          keywords: ["baião"],
        });
        await orchestrator.createPlace({
          name: "Museu de Paleontologia",
          category: "cultura",
          city: "Santana do Cariri",
          summary: "Fósseis da Chapada",
        });
        await orchestrator.createPlace({
          name: "Rascunho",
          published_at: null,
          source: null,
        });
      });

      test("Without filters", async () => {
        const response = await getPlaces("", testerToken);

        expect(response.status).toBe(200);

        const responseBody = await response.json();

        expect(responseBody.map(({ name }) => name)).toEqual([
          "Água na Boca",
          "Estátua do Padre Cícero (Colina do Horto)",
          "Museu de Paleontologia",
        ]);
        expect(responseBody[1]).toEqual({
          slug: "estatua-do-padre-cicero-colina-do-horto",
          name: "Estátua do Padre Cícero (Colina do Horto)",
          category: "fe",
          city: "Juazeiro do Norte",
          summary: "Mirante e devoção",
          price_level: 0,
          open_status: {
            status: "open",
            changes_at: responseBody[1].open_status.changes_at,
          },
          photo: cover,
        });
        expect(responseBody[2].photo).toBeNull();
        expect(responseBody[2].price_level).toBeNull();
        expect(responseBody[2].open_status).toEqual({
          status: "unknown",
          changes_at: null,
        });
      });

      test.each([
        ["q=padre cicero horto", ["Estátua do Padre Cícero (Colina do Horto)"]],
        ["q=HORTO  Cícero", ["Estátua do Padre Cícero (Colina do Horto)"]],
        ["q=baiao crato", ["Água na Boca"]],
        ["q=horto crato", []],
        ["q=zzzz", []],
        ["q=100%25", ["Água na Boca"]],
        ["q=_", []],
        [
          "q=",
          [
            "Água na Boca",
            "Estátua do Padre Cícero (Colina do Horto)",
            "Museu de Paleontologia",
          ],
        ],
        ["city=Crato", ["Água na Boca"]],
        ["category=cultura", ["Museu de Paleontologia"]],
        ["max_price=0", ["Estátua do Padre Cícero (Colina do Horto)"]],
        [
          "max_price=3",
          ["Água na Boca", "Estátua do Padre Cícero (Colina do Horto)"],
        ],
        ["open_now=true", ["Estátua do Padre Cícero (Colina do Horto)"]],
        [
          "q=padre&city=Juazeiro do Norte&category=fe&max_price=1&open_now=true",
          ["Estátua do Padre Cícero (Colina do Horto)"],
        ],
        ["city=Crato&category=fe", []],
      ])("With `%s`", async (queryString, expectedNames) => {
        const response = await getPlaces(queryString, testerToken);

        expect(response.status).toBe(200);

        const responseBody = await response.json();

        expect(responseBody.map(({ name }) => name)).toEqual(expectedNames);
      });

      test.each([
        [`q=${"a".repeat(61)}`],
        ["city=Fortaleza"],
        ["category=bar"],
        ["max_price=4"],
        ["max_price=barato"],
        ["open_now=talvez"],
        ["city=Crato&city=Barbalha"],
      ])("With invalid `%s`", async (queryString) => {
        const response = await getPlaces(queryString, testerToken);

        expect(response.status).toBe(400);
        expect((await response.json()).name).toBe("ValidationError");
      });

      test("With `unpublished=true`", async () => {
        const response = await getPlaces("unpublished=true", testerToken);

        expect(response.status).toBe(403);
      });
    });
  });

  describe("Curator", () => {
    test("Without filters", async () => {
      const response = await getPlaces("category=cultura", curatorToken);

      expect(response.status).toBe(200);

      const [museum] = await response.json();

      expect(museum).toMatchObject({
        name: "Museu de Paleontologia",
        verified_at: "2026-12-01",
        missing_fields: [
          "opening_hours",
          "price",
          "contact",
          "accessibility",
          "photos",
        ],
        missing_required_fields: [],
      });
      expect(Date.parse(museum.published_at)).not.toBeNaN();
    });

    test("With `unpublished=true`", async () => {
      const response = await getPlaces("unpublished=true", curatorToken);

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toHaveLength(1);
      expect(responseBody[0]).toMatchObject({
        name: "Rascunho",
        published_at: null,
        missing_required_fields: ["source"],
      });
    });
  });
});

async function getPlaces(queryString, sessionToken) {
  return await fetch(`${webserver.origin}/api/v1/places?${queryString}`, {
    headers: { Cookie: `session_id=${sessionToken}` },
  });
}

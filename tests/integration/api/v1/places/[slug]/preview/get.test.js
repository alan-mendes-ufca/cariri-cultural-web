import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";

const photo = {
  path: "/photos/memorial-padre-cicero-01.webp",
  alt: "Fachada",
  credit: "Autora",
  license: "CC BY 4.0",
  focus: "right",
};

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/places/[slug]/preview", () => {
  describe("Anonymous user", () => {
    test("Published place with photo", async () => {
      const place = await orchestrator.createPlace({ photos: [photo] });
      const response = await getPreview(place);
      const image = Buffer.from(await response.arrayBuffer());

      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe("image/png");
      // Largura e altura ficam no começo do arquivo PNG.
      expect(image.readUInt32BE(16)).toBe(1200);
      expect(image.readUInt32BE(20)).toBe(630);
      // Só a faixa da marca, sem a foto, tem cerca de 20 KB.
      expect(image.length).toBeGreaterThan(100_000);
    });

    test("Published place without photo", async () => {
      const place = await orchestrator.createPlace({ photos: [] });
      const response = await getPreview(place);

      expect(response.status).toBe(404);
    });

    test("Draft", async () => {
      const place = await orchestrator.createPlace({
        photos: [photo],
        published_at: null,
      });
      const response = await getPreview(place);

      expect(response.status).toBe(404);
    });
  });
});

async function getPreview(place) {
  return await fetch(`${webserver.origin}/api/v1/places/${place.slug}/preview`);
}

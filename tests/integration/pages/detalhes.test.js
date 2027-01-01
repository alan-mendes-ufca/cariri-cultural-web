import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /lugares/[slug]", () => {
  test("Published place", async () => {
    const place = await orchestrator.createPlace({
      name: "Museu da Prévia",
      summary: "Resumo que aparece na prévia",
      photos: [{ path: "/photos/previa-01.webp", alt: "Fachada" }],
    });

    const html = await getHtml(`/lugares/${place.slug}`);

    expect(html).toContain(">Museu da Prévia | Cariri Cultural</title>");
    expect(getMeta(html, "og:title")).toBe("Museu da Prévia");
    expect(getMeta(html, "og:description")).toBe(
      "Resumo que aparece na prévia",
    );
    expect(getMeta(html, "og:image")).toBe(
      `${webserver.origin}/_next/image?url=%2Fapi%2Fv1%2Fplaces%2F${place.slug}%2Fpreview&amp;w=1200&amp;q=75`,
    );
    expect(html).toContain('content="noindex,nofollow"');
  });

  test("Draft does not leak in the HTML", async () => {
    const place = await orchestrator.createPlace({
      name: "Lugar Secreto",
      summary: "Resumo secreto",
      published_at: null,
    });

    const html = await getHtml(`/lugares/${place.slug}`);

    expect(html).not.toContain("Lugar Secreto");
    expect(html).not.toContain("Resumo secreto");
  });
});

describe("GET /agenda/[slug]", () => {
  test("Published event", async () => {
    const event = await orchestrator.createEvent({ title: "Festa da Prévia" });
    const html = await getHtml(`/agenda/${event.slug}`);

    expect(getMeta(html, "og:title")).toBe("Festa da Prévia");
    // Sem foto, vale a prévia geral do projeto.
    expect(getMeta(html, "og:image")).toBe(`${webserver.origin}/previa.jpg`);
  });

  test("Draft does not leak in the HTML", async () => {
    const event = await orchestrator.createEvent({
      title: "Evento Secreto",
      published_at: null,
    });
    const html = await getHtml(`/agenda/${event.slug}`);

    expect(html).not.toContain("Evento Secreto");
  });
});

async function getHtml(path) {
  const response = await fetch(webserver.origin + path);
  expect(response.status).toBe(200);
  return await response.text();
}

function getMeta(html, property) {
  return html.match(
    new RegExp(`<meta property="${property}" content="([^"]*)"`),
  )?.[1];
}

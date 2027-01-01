import { parseSources } from "components/source";

describe("components/source.js", () => {
  describe(".parseSources()", () => {
    test("Without source", () => {
      expect(parseSources(null)).toEqual([]);
    });

    test("With plain text", () => {
      expect(parseSources("Telefone, com a recepção")).toEqual([
        { label: "Telefone, com a recepção" },
      ]);
    });

    test("With `;` inside parentheses", () => {
      const source = "Guia (consultado em 01/12; horários divergem)";
      expect(parseSources(source)).toEqual([{ label: source }]);
    });

    test("With names, links and a link without name", () => {
      expect(
        parseSources(
          "Prefeitura — https://www.exemplo.com/a?id=1 ; https://www.exemplo.com/b ; Ibram — https://exemplo.org/c (página antiga)",
        ),
      ).toEqual([
        { label: "Prefeitura", url: "https://www.exemplo.com/a?id=1" },
        { label: "exemplo.com", url: "https://www.exemplo.com/b" },
        { label: "Ibram (página antiga)", url: "https://exemplo.org/c" },
      ]);
    });
  });
});

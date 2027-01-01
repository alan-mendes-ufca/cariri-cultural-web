// A curadoria escreve a fonte em texto livre: "Prefeitura — https://... ; Site".
// Devolve cada fonte com o nome e, se houver, o link. Nada do texto se perde.
export function parseSources(source) {
  return (source || "")
    .split(/\s*;\s+(?![^(]*\))/)
    .filter(Boolean)
    .map((text) => {
      const url = text.match(/https?:\/\/[^\s)]+/)?.[0].replace(/[.,;]+$/, "");
      if (!url || !URL.canParse(url)) return { label: text };
      const label = text
        .replace(url, "")
        .replace(/\s+/g, " ")
        .replace(/\s*[—–:-]\s*(?=\(|$)/, " ")
        .trim();
      if (!label) return { label: getHost(url), url };
      // "Corroborada por https://..." não pode terminar no "por".
      const end = /\s(por|em|no|na|de)$/.test(label) ? " " + getHost(url) : "";
      return { label: label[0].toUpperCase() + label.slice(1) + end, url };
    });
}
export function getHost(url) {
  return new URL(url).hostname.replace(/^www\./, "");
}

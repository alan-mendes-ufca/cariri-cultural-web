// Sem nenhum `import`, para que os scripts de `infra/scripts/` também o usem.

function generate(name, fallback = "lugar") {
  const slug = name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return slug || fallback;
}

const slug = {
  generate,
};

export default slug;

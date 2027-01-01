function getOrigin() {
  if (["test", "development"].includes(process.env.NODE_ENV)) {
    // Os testes usam outra porta, para nunca falar com o app de desenvolvimento.
    return `http://localhost:${process.env.PORT || 3000}`;
  }

  if (process.env.VERCEL_ENV === "preview") {
    return `https://${process.env.VERCEL_URL}`;
  }

  // Preenchida pela Vercel com o endereço de produção do projeto.
  return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
}

const webserver = {
  origin: getOrigin(),
};

export default webserver;

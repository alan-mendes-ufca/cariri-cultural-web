import Joi from "joi";
import catalog from "models/catalog.js";
import place from "models/place.js";
import report from "models/report.js";
import { ValidationError } from "infra/errors.js";

const username = Joi.string().alphanum().min(3).max(30).messages({
  "string.alphanum": "O nome de usuário só pode ter letras e números.",
  "string.min": "O nome de usuário precisa ter pelo menos 3 caracteres.",
  "string.max": "O nome de usuário pode ter no máximo 30 caracteres.",
});

const email = Joi.string()
  .trim()
  .max(254)
  .email({ tlds: { allow: false } })
  .messages({
    "string.email": "Este e-mail não parece válido.",
    "string.max": "O e-mail pode ter no máximo 254 caracteres.",
  });

const password = Joi.string().min(8).max(72).messages({
  "string.min": "A senha precisa ter pelo menos 8 caracteres.",
  "string.max": "A senha pode ter no máximo 72 caracteres.",
});

const date = Joi.string()
  .custom((value, helpers) => {
    const isDate =
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !Number.isNaN(Date.parse(value)) &&
      new Date(value).toISOString().startsWith(value);

    return isDate ? value : helpers.error("date.invalid");
  })
  .messages({ "date.invalid": "Esta data não existe: {#label}." });

const verifiedAt = date
  .custom((value, helpers) => {
    const today = catalog.getStartOfDayInFortaleza(new Date());
    return Date.parse(value) > today ? helpers.error("date.future") : value;
  })
  .messages({
    "date.future": "A data de verificação não pode estar no futuro.",
  });

// Sem o fuso, "20:00" viraria outro horário no servidor, que roda em UTC.
const instant = Joi.string()
  .pattern(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/,
  )
  .custom((value, helpers) =>
    Number.isNaN(Date.parse(value))
      ? helpers.error("string.pattern.base")
      : value,
  );

const time = Joi.string().pattern(/^([01]\d|2[0-3]):[0-5]\d$/);
const text = Joi.string().trim().max(5000).allow(null, "");
const shortText = Joi.string().trim().max(300).allow(null, "");
const url = Joi.string()
  .trim()
  .max(500)
  .uri({ scheme: ["https", "http"] })
  .allow(null, "");
const phone = Joi.string()
  .trim()
  .pattern(/^\+?[\d\s()-]{8,20}$/)
  .allow(null, "");
const slug = Joi.string().max(140);

const photos = Joi.array()
  .max(12)
  .items(
    Joi.object({
      path: Joi.string()
        .pattern(/^\/photos\/[\w-]+\.(webp|jpe?g|png)$/)
        .required()
        .label("caminho da foto"),
      alt: Joi.string().trim().max(200).required().label("descrição da foto"),
      credit: shortText.label("autor da foto"),
      license: shortText.label("licença da foto"),
      source_url: url.label("fonte da foto"),
      // A parte que não pode ser cortada. Sem valor, é o centro.
      focus: Joi.valid("top", "bottom", "left", "right", "", null).label(
        "enquadramento da foto",
      ),
    }),
  );

const placeFields = {
  name: Joi.string().trim().max(120).label("nome"),
  category: Joi.valid(...place.CATEGORIES).label("tipo"),
  city: Joi.valid(...place.CITIES).label("cidade"),
  summary: shortText.max(200).label("resumo"),
  address: shortText.label("endereço"),
  source: text.max(1000).label("fonte"),
  verified_at: verifiedAt.allow(null, "").label("data de verificação"),
  description: text.label("descrição"),
  latitude: Joi.number().min(-90).max(90).allow(null).label("latitude"),
  longitude: Joi.number().min(-180).max(180).allow(null).label("longitude"),
  phone: phone.label("telefone"),
  whatsapp: phone.label("WhatsApp"),
  instagram: Joi.string()
    .trim()
    .pattern(/^(@?[\w.]{1,30}|https:\/\/(www\.)?instagram\.com\/[\w./?=&-]+)$/)
    .allow(null, "")
    .label("Instagram"),
  website: url.label("site"),
  opening_hours: Joi.array()
    .max(28)
    .items(
      Joi.object({
        weekday: Joi.number()
          .integer()
          .min(0)
          .max(6)
          .required()
          .label("dia da semana"),
        opens: time.required().label("hora de abrir"),
        closes: time.required().label("hora de fechar"),
      }),
    )
    .allow(null)
    .label("horários"),
  opening_note: shortText.label("observação de horário"),
  closed_note: shortText.label("aviso de fechamento"),
  price_level: Joi.number().integer().min(0).max(3).allow(null).label("preço"),
  price_note: shortText.label("observação de preço"),
  service_format: Joi.valid(
    "mesa",
    "self_service",
    "rodizio",
    "balcao",
    null,
  ).label("atendimento"),
  menu_url: url.label("cardápio"),
  rules: text.label("regras"),
  accessibility: text.label("acessibilidade"),
  safety: text.label("segurança"),
  keywords: Joi.array()
    .max(20)
    .items(Joi.string().trim().max(40).label("palavra-chave"))
    .label("palavras-chave"),
  photos: photos.label("fotos"),
  published: Joi.boolean().label("publicação"),
};

const eventFields = {
  title: Joi.string().trim().max(120).label("título"),
  summary: placeFields.summary,
  city: placeFields.city,
  starts_at: instant.label("início"),
  ends_at: instant.allow(null).label("término"),
  place_slug: slug.allow(null).label("lugar"),
  address: placeFields.address,
  price_level: placeFields.price_level,
  price_note: placeFields.price_note,
  description: placeFields.description,
  link_url: url.label("link"),
  photos: placeFields.photos,
  source: placeFields.source,
  verified_at: placeFields.verified_at,
  published: placeFields.published,
};

const schemas = {
  // Sem as regras de tamanho e formato: quem erra ao entrar recebe sempre a
  // mesma resposta, e não uma pista sobre a senha.
  "create:session": Joi.object({
    email: Joi.string().trim().required().label("e-mail"),
    password: Joi.string().required().label("senha"),
  }),

  "create:user": Joi.object({
    invitation_id: Joi.string().required().label("convite"),
    username: username.required().label("nome de usuário"),
    email: email.required().label("e-mail"),
    password: password.required().label("senha"),
  }),

  "create:invitation": Joi.object({
    note: Joi.string().trim().max(60).allow("", null).messages({
      "string.max": "A anotação pode ter no máximo 60 caracteres.",
    }),
  }),

  "search:places": Joi.object({
    q: Joi.string().trim().max(60).allow("").label("busca").messages({
      "string.max": "A busca pode ter no máximo 60 caracteres.",
    }),
    city: Joi.valid(...place.CITIES).label("cidade"),
    category: Joi.valid(...place.CATEGORIES).label("tipo"),
    max_price: Joi.number().integer().min(0).max(3).label("preço"),
    open_now: Joi.boolean().valid(true).label("aberto agora"),
    unpublished: Joi.boolean().valid(true).label("rascunhos"),
  }),

  "create:place": Joi.object({
    ...placeFields,
    name: placeFields.name.required(),
    category: placeFields.category.required(),
    city: placeFields.city.required(),
  }),

  "update:place": Joi.object(placeFields).min(1),

  "search:events": Joi.object({
    from: date.label("de"),
    to: date.label("até"),
    city: placeFields.city,
    unpublished: Joi.boolean().valid(true).label("rascunhos"),
  }),

  // A cidade só é dispensada quando o lugar já diz qual é.
  "create:event": Joi.object({
    ...eventFields,
    title: eventFields.title.required(),
    starts_at: eventFields.starts_at.required(),
  }),

  "update:event": Joi.object(eventFields).min(1),

  "create:report": Joi.object({
    kind: Joi.valid(...report.KINDS)
      .required()
      .label("tipo do relato"),
    message: Joi.string().trim().max(1000).required().label("mensagem"),
    place_slug: slug.label("lugar"),
    event_slug: slug.label("evento"),
  })
    .custom((value, helpers) => {
      const targets = [value.place_slug, value.event_slug].filter(Boolean);
      const expected = value.kind === "wrong_data" ? 1 : 0;
      return targets.length === expected
        ? value
        : helpers.error("report.target");
    })
    .messages({
      "report.target":
        "Só um dado errado aponta para um lugar ou um evento, e para um só.",
    }),

  "update:report": Joi.object({
    resolved: Joi.boolean().valid(true).required().label("resolvido"),
  }),

  "update:user": Joi.object({
    username: username.label("nome de usuário"),
    email: email.label("e-mail"),
    password: password.label("senha"),
  }).min(1),
};

const defaultMessages = {
  "any.only": "Este valor não é aceito: {#label}.",
  "number.base": "Este valor não é aceito: {#label}.",
  "number.integer": "Este valor não é aceito: {#label}.",
  "number.min": "Este valor não é aceito: {#label}.",
  "number.max": "Este valor não é aceito: {#label}.",
  "any.required": "Falta preencher: {#label}.",
  "string.empty": "Falta preencher: {#label}.",
  "string.max": "Texto longo demais: {#label} (até {#limit} caracteres).",
  "string.uri": "O endereço precisa começar com https://: {#label}.",
  "string.pattern.base": "Este valor não está no formato certo: {#label}.",
  "array.base": "Este valor não é aceito: {#label}.",
  "array.max": "Itens demais: {#label} (até {#limit}).",
  "boolean.base": "Este valor não é aceito: {#label}.",
  "string.base": "O valor enviado não é um texto: {#label}.",
  "object.base": "Os dados enviados não estão no formato esperado.",
  "object.min": "Nenhum dado foi enviado.",
  "object.unknown": "Este campo não é aceito: {#label}.",
};

function validateRequest(inputValues, schemaName) {
  const { error, value } = schemas[schemaName].validate(inputValues || {}, {
    messages: defaultMessages,
    errors: { wrap: { label: false } },
  });

  if (error) {
    throw new ValidationError({
      message: error.details[0].message,
      action: "Ajuste os dados e tente novamente.",
      cause: error,
    });
  }

  return acceptsEmptyText.has(schemaName) ? replaceEmptyText(value) : value;
}

// Campo apagado no formulário chega como "", e no banco ausente é nulo.
const acceptsEmptyText = new Set([
  "create:place",
  "update:place",
  "create:event",
  "update:event",
]);

function replaceEmptyText(values) {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      value === "" ? null : value,
    ]),
  );
}

export default validateRequest;

import Joi from "joi";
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

  "update:user": Joi.object({
    username: username.label("nome de usuário"),
    email: email.label("e-mail"),
    password: password.label("senha"),
  }).min(1),
};

const defaultMessages = {
  "any.required": "Falta preencher: {#label}.",
  "string.empty": "Falta preencher: {#label}.",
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

  return value;
}

export default validateRequest;

import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import { ForbiddenError, ValidationError } from "infra/errors.js";
import authorization from "models/authorization.js";
import event from "models/event.js";
import validateRequest from "models/validateRequest.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(controller.canRequest("read:event"), getHandler)
  .post(controller.canRequest("create:event"), postHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const filters = validateRequest(request.query, "search:events");

  if (
    filters.unpublished &&
    !authorization.can(userTryingToGet, "read:event:unpublished")
  ) {
    throw new ForbiddenError({
      message: "Só a curadoria pode ver rascunhos.",
      action: "Volte para a agenda.",
    });
  }

  if (filters.from && filters.to && filters.to < filters.from) {
    throw new ValidationError({
      message: "O fim do período vem antes do começo.",
      action: "Ajuste as datas e tente novamente.",
    });
  }

  const eventsFound = filters.unpublished
    ? await event.findAllUnpublished(filters)
    : await event.findAllInPeriod(filters);

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:event",
    eventsFound,
  );

  return response.status(200).json(secureOutputValues);
}

async function postHandler(request, response) {
  const userTryingToPost = request.context.user;
  const userInputValues = validateRequest(request.body, "create:event");

  const newEvent = await event.create({
    ...userInputValues,
    updated_by: userTryingToPost.id,
  });

  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:event",
    newEvent,
  );

  return response.status(201).json(secureOutputValues);
}

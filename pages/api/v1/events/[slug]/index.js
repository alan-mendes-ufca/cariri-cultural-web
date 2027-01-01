import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import authorization from "models/authorization.js";
import event from "models/event.js";
import validateRequest from "models/validateRequest.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(controller.canRequest("read:event"), getHandler)
  .patch(controller.canRequest("update:event"), patchHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;

  const eventFound = await event.findOneBySlug(request.query.slug, {
    includeUnpublished: authorization.can(
      userTryingToGet,
      "read:event:unpublished",
    ),
  });

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:event",
    eventFound,
  );

  return response.status(200).json(secureOutputValues);
}

async function patchHandler(request, response) {
  const userTryingToPatch = request.context.user;
  const userInputValues = validateRequest(request.body, "update:event");

  const updatedEvent = await event.update(request.query.slug, {
    ...userInputValues,
    updated_by: userTryingToPatch.id,
  });

  const secureOutputValues = authorization.filterOutput(
    userTryingToPatch,
    "read:event",
    updatedEvent,
  );

  return response.status(200).json(secureOutputValues);
}

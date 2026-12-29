import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import { ForbiddenError } from "infra/errors.js";
import authorization from "models/authorization.js";
import place from "models/place.js";
import validateRequest from "models/validateRequest.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(controller.canRequest("read:place"), getHandler)
  .post(controller.canRequest("create:place"), postHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const filters = validateRequest(request.query, "search:places");

  if (
    filters.unpublished &&
    !authorization.can(userTryingToGet, "read:place:unpublished")
  ) {
    throw new ForbiddenError({
      message: "Só a curadoria pode ver rascunhos.",
      action: "Volte para a lista de lugares.",
    });
  }

  const placesFound = await place.search(filters);

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:place",
    placesFound,
  );

  return response.status(200).json(secureOutputValues);
}

async function postHandler(request, response) {
  const userTryingToPost = request.context.user;
  const userInputValues = validateRequest(request.body, "create:place");

  const newPlace = await place.create({
    ...userInputValues,
    updated_by: userTryingToPost.id,
  });

  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:place",
    newPlace,
  );

  return response.status(201).json(secureOutputValues);
}

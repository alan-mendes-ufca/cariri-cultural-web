import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import authorization from "models/authorization.js";
import place from "models/place.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(controller.canRequest("read:place"), getHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;

  const placeFound = await place.findOneBySlug(request.query.slug, {
    includeUnpublished: authorization.can(
      userTryingToGet,
      "read:place:unpublished",
    ),
  });

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:place",
    placeFound,
  );

  return response.status(200).json(secureOutputValues);
}

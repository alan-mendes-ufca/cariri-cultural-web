import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import authorization from "models/authorization.js";
import event from "models/event.js";
import place from "models/place.js";
import validateRequest from "models/validateRequest.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(controller.canRequest("read:place"), getHandler)
  .patch(controller.canRequest("update:place"), patchHandler)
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
    {
      ...placeFound,
      upcoming_events: await event.findUpcomingByPlaceId(placeFound.id),
    },
  );

  return response.status(200).json(secureOutputValues);
}

async function patchHandler(request, response) {
  const userTryingToPatch = request.context.user;
  const userInputValues = validateRequest(request.body, "update:place");

  const updatedPlace = await place.update(request.query.slug, {
    ...userInputValues,
    updated_by: userTryingToPatch.id,
  });

  const secureOutputValues = authorization.filterOutput(
    userTryingToPatch,
    "read:place",
    {
      ...updatedPlace,
      upcoming_events: await event.findUpcomingByPlaceId(updatedPlace.id),
    },
  );

  return response.status(200).json(secureOutputValues);
}

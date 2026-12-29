import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import authorization from "models/authorization.js";
import invitation from "models/invitation.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(controller.canRequest("read:invitation"), getHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const validInvitation = await invitation.findOneValidById(request.query.id);

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:invitation",
    validInvitation,
  );

  return response.status(200).json(secureOutputValues);
}

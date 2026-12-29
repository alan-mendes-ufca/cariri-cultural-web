import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import authorization from "models/authorization.js";
import invitation from "models/invitation.js";
import validateRequest from "models/validateRequest.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(controller.canRequest("read:invitation:all"), getHandler)
  .post(controller.canRequest("create:invitation"), postHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const invitationsFound = await invitation.findAll();

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:invitation:all",
    invitationsFound,
  );

  return response.status(200).json(secureOutputValues);
}

async function postHandler(request, response) {
  const userTryingToPost = request.context.user;
  const userInputValues = validateRequest(request.body, "create:invitation");

  const newInvitation = await invitation.create({
    note: userInputValues.note,
    created_by: userTryingToPost.id,
  });

  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "create:invitation",
    newInvitation,
  );

  return response.status(201).json(secureOutputValues);
}

import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import authorization from "models/authorization.js";
import session from "models/session.js";
import user from "models/user.js";
import validateRequest from "models/validateRequest.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .post(controller.canRequest("create:user"), postHandler)
  .handler(controller.errorHandlers);

async function postHandler(request, response) {
  const { invitation_id, ...userInputValues } = validateRequest(
    request.body,
    "create:user",
  );

  const newUser = await user.createFromInvitation(
    invitation_id,
    userInputValues,
  );

  const newSession = await session.create(newUser.id);
  controller.setSessionCookie(newSession.token, response);

  // Quem pediu era anônimo, mas a conta criada já é da própria pessoa.
  const secureOutputValues = authorization.filterOutput(
    newUser,
    "read:user:self",
    newUser,
  );

  return response.status(201).json(secureOutputValues);
}

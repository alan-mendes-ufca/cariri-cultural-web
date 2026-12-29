import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import authorization from "models/authorization.js";
import report from "models/report.js";
import validateRequest from "models/validateRequest.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(controller.canRequest("read:report"), getHandler)
  .post(controller.canRequest("create:report"), postHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const reportsFound = await report.findAllOpen();

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:report",
    reportsFound,
  );

  return response.status(200).json(secureOutputValues);
}

async function postHandler(request, response) {
  const userTryingToPost = request.context.user;
  const userInputValues = validateRequest(request.body, "create:report");

  const newReport = await report.create({
    ...userInputValues,
    user_id: userTryingToPost.id,
  });

  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:report",
    newReport,
  );

  return response.status(201).json(secureOutputValues);
}

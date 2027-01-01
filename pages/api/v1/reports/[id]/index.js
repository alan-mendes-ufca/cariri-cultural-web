import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import authorization from "models/authorization.js";
import report from "models/report.js";
import validateRequest from "models/validateRequest.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .patch(controller.canRequest("update:report"), patchHandler)
  .handler(controller.errorHandlers);

async function patchHandler(request, response) {
  const userTryingToPatch = request.context.user;
  validateRequest(request.body, "update:report");

  const resolvedReport = await report.resolve(request.query.id);

  const secureOutputValues = authorization.filterOutput(
    userTryingToPatch,
    "read:report",
    resolvedReport,
  );

  return response.status(200).json(secureOutputValues);
}

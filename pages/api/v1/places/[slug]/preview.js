import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import previewImage from "infra/preview-image.js";
import place from "models/place.js";

export default createRouter().get(getHandler).handler(controller.errorHandlers);

// Só o que está publicado: quem lê a prévia é o aplicativo de mensagem.
async function getHandler(request, response) {
  const { photos } = await place.findOneBySlug(request.query.slug);
  return await previewImage.send(response, photos?.[0]);
}

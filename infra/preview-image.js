import { ImageResponse } from "next/og";
import { photoAuthor } from "components/placeOptions";
import { NotFoundError, ServiceError } from "infra/errors.js";
import webserver from "infra/webserver.js";

const WIDTH = 1200;
const HEIGHT = 630;
// A chapada do alto da faixa sobe sobre a foto.
const BAND_HEIGHT = 160;
const PHOTO_HEIGHT = 526;
const PHOTO_PATH = /^\/photos\/[\w.-]+$/;

const POSITIONS = {
  top: "50% 0%",
  bottom: "50% 100%",
  left: "25% 50%",
  right: "75% 50%",
};

// Foto de capa com a faixa do projeto: é o que aparece ao compartilhar o link.
async function send(response, photo) {
  // Só fotos do próprio site: o servidor não busca outro endereço.
  if (!PHOTO_PATH.test(photo?.path)) {
    throw new NotFoundError({
      message: "Este conteúdo não tem foto para a prévia.",
      action: "Use a imagem geral do projeto.",
    });
  }

  const photoFile = await getPhotoAsJpeg(photo.path);

  if (!photoFile) {
    const fallback = await getFile("/previa.jpg");
    return sendImage(response, "image/jpeg", await fallback.arrayBuffer());
  }

  const photoSource = await getDataUrl(photoFile, "image/jpeg");
  const bandSource = await getDataUrl(
    await getFile("/previa-faixa.svg"),
    "image/svg+xml",
  );

  const image = new ImageResponse(
    <div style={{ display: "flex", width: WIDTH, height: HEIGHT }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photoSource}
        alt=""
        width={WIDTH}
        height={PHOTO_HEIGHT}
        style={{
          objectFit: "cover",
          objectPosition: POSITIONS[photo.focus] || "50% 50%",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={bandSource}
        alt=""
        width={WIDTH}
        height={BAND_HEIGHT}
        style={{ position: "absolute", left: 0, bottom: 0 }}
      />
      {photo.credit && (
        <div
          style={{
            position: "absolute",
            right: 36,
            bottom: 38,
            width: 520,
            display: "flex",
            justifyContent: "flex-end",
            textAlign: "right",
            fontSize: 22,
            color: "#f0d3a6",
          }}
        >
          {`Foto: ${photoAuthor(photo.credit)} · ${photo.license}`}
        </div>
      )}
    </div>,
    { width: WIDTH, height: HEIGHT },
  );

  return sendImage(response, "image/png", await image.arrayBuffer());
}

// O `ImageResponse` não lê WebP. O otimizador converte para JPEG, mas a Vercel
// devolve o WebP original quando converter não diminui o arquivo; em uma largura
// menor, a conversão volta a compensar.
async function getPhotoAsJpeg(path) {
  for (const width of [1200, 1080, 828, 640]) {
    const file = await getFile(
      `/_next/image?url=${encodeURIComponent(path)}&w=${width}&q=75`,
      { headers: { Accept: "image/jpeg" } },
    );

    if (file.headers.get("content-type") === "image/jpeg") return file;
  }

  return null;
}

async function getFile(path, options) {
  const file = await fetch(webserver.origin + path, options);

  if (!file.ok) {
    throw new ServiceError({
      message: `Não foi possível ler ${path} para montar a prévia.`,
    });
  }

  return file;
}

async function getDataUrl(file, type) {
  const content = Buffer.from(await file.arrayBuffer()).toString("base64");
  return `data:${type};base64,${content}`;
}

function sendImage(response, type, content) {
  response.setHeader("Content-Type", type);
  response.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400");
  return response.status(200).send(Buffer.from(content));
}

const previewImage = { send };

export default previewImage;

import { ImageResponse } from "next/og";
import { photoAuthor } from "components/placeOptions";
import { NotFoundError, ServiceError } from "infra/errors.js";
import webserver from "infra/webserver.js";

const WIDTH = 1200;
const HEIGHT = 630;
const BAND_HEIGHT = 134;
const PHOTO_HEIGHT = HEIGHT - BAND_HEIGHT;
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

  const [photoSource, bandSource] = await Promise.all([
    getDataUrl(getJpegPath(photo.path), "image/jpeg"),
    getDataUrl("/previa-faixa.svg", "image/svg+xml"),
  ]);

  const image = new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column" }}>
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
      <img src={bandSource} alt="" width={WIDTH} height={BAND_HEIGHT} />
      {photo.credit && (
        <div
          style={{
            position: "absolute",
            right: 36,
            bottom: 34,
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

  const body = Buffer.from(await image.arrayBuffer());

  response.setHeader("Content-Type", "image/png");
  response.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400");
  return response.status(200).send(body);
}

// O `ImageResponse` não lê WebP; o otimizador do Next.js entrega JPEG a quem pede.
function getJpegPath(path) {
  return `/_next/image?url=${encodeURIComponent(path)}&w=1200&q=75`;
}

async function getDataUrl(path, type) {
  const file = await fetch(webserver.origin + path, {
    headers: { Accept: type },
  });

  if (!file.ok) {
    throw new ServiceError({
      message: `Não foi possível ler ${path} para montar a prévia.`,
    });
  }

  const content = Buffer.from(await file.arrayBuffer()).toString("base64");
  return `data:${type};base64,${content}`;
}

const previewImage = { send };

export default previewImage;

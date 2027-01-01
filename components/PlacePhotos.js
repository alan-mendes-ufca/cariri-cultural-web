import Image from "next/image";
import { photoAuthor } from "./placeOptions";
import TextLink from "./ui/TextLink";
import styles from "./PlacePhotos.module.css";
function Credit({ photo }) {
  return (
    <>
      {photo.credit} · {photo.license}
      {photo.source_url && (
        <>
          {" "}
          · <TextLink href={photo.source_url}>Fonte</TextLink>
        </>
      )}
    </>
  );
}
function Frame({ photo, cover = false }) {
  return (
    <a
      href={photo.path}
      className={[styles.frame, cover && styles.cover]
        .filter(Boolean)
        .join(" ")}
    >
      <Image
        src={photo.path}
        alt={(photo.alt || "Foto do lugar") + " (abrir foto inteira)"}
        fill
        sizes={cover ? "(max-width: 760px) 100vw, 720px" : "240px"}
        priority={cover}
        data-focus={photo.focus || undefined}
      />
    </a>
  );
}
export function CoverPhoto({ photo }) {
  return (
    <figure className={styles.figure}>
      <Frame photo={photo} cover />
      {photo.credit && (
        <figcaption>
          <Credit photo={photo} />
        </figcaption>
      )}
    </figure>
  );
}
export default function PlacePhotos({ photos }) {
  return (
    <section className={styles.photos} aria-label="Mais fotos">
      <h2>Mais fotos</h2>
      <div className={styles.gallery}>
        {photos.map((photo) => (
          <figure key={photo.path} className={styles.figure}>
            <Frame photo={photo} />
            {photo.credit && (
              <figcaption>
                {photoAuthor(photo.credit)} · {photo.license}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
      <details className={styles.credits}>
        <summary>Créditos completos</summary>
        <ol>
          {photos.map((photo) => (
            <li key={photo.path}>
              <Credit photo={photo} />
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}

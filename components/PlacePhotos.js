import Image from "next/image";
import TextLink from "./ui/TextLink";
import styles from "./PlacePhotos.module.css";
function Photo({ photo, cover = false }) {
  return (
    <figure className={styles.figure}>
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
          sizes={
            cover
              ? "(max-width: 760px) 100vw, 720px"
              : "(max-width: 450px) 100vw, 360px"
          }
          priority={cover}
        />
      </a>
      <figcaption>
        {photo.credit} · {photo.license}
        {photo.source_url && (
          <>
            {" "}
            · <TextLink href={photo.source_url}>Fonte</TextLink>
          </>
        )}
      </figcaption>
    </figure>
  );
}
export function CoverPhoto({ photo }) {
  return <Photo photo={photo} cover />;
}
export default function PlacePhotos({ photos }) {
  return (
    <section className={styles.gallery} aria-label="Mais fotos">
      {photos.map((photo) => (
        <Photo key={photo.path} photo={photo} />
      ))}
    </section>
  );
}

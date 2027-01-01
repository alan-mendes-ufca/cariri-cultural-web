import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Button from "./ui/Button";
import TextLink from "./ui/TextLink";
import Icon from "./Icon";
import detail from "./PlaceDetails.module.css";
import styles from "./PlacePhotos.module.css";
const THUMBS = 3;
function getAlt(photo) {
  return photo.alt || "Foto do lugar";
}
// As fotos ficam lado a lado e rolam na horizontal: no celular, basta deslizar.
function Viewer({ photos, start, onClose }) {
  const dialog = useRef(null);
  const track = useRef(null);
  const [current, setCurrent] = useState(start);
  useEffect(() => {
    dialog.current.showModal();
    track.current.scrollLeft = start * track.current.clientWidth;
    track.current.focus();
  }, [start]);
  function move(step) {
    track.current.scrollTo({
      left: (current + step) * track.current.clientWidth,
    });
  }
  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      aria-label="Fotos"
      onClose={onClose}
    >
      <div className={styles.viewerBar}>
        <span role="status">
          {current + 1} de {photos.length}
        </span>
        <Button
          variant="icon"
          label="Fechar fotos"
          onClick={() => dialog.current.close()}
        >
          <Icon name="close" size={22} />
        </Button>
      </div>
      <div
        ref={track}
        className={styles.track}
        tabIndex={0}
        role="group"
        aria-label="Deslize ou use as setas para ver as fotos"
        onScroll={({ currentTarget }) =>
          setCurrent(
            Math.round(currentTarget.scrollLeft / currentTarget.clientWidth),
          )
        }
      >
        {photos.map((photo) => (
          <div key={photo.path} className={styles.slide}>
            <Image src={photo.path} alt={getAlt(photo)} fill sizes="100vw" />
          </div>
        ))}
      </div>
      {photos.length > 1 && (
        <div className={styles.viewerBar}>
          <Button
            variant="icon"
            label="Foto anterior"
            disabled={current === 0}
            onClick={() => move(-1)}
          >
            <Icon name="previous" size={22} />
          </Button>
          <Button
            variant="icon"
            label="Próxima foto"
            disabled={current === photos.length - 1}
            onClick={() => move(1)}
          >
            <Icon name="next" size={22} />
          </Button>
        </div>
      )}
    </dialog>
  );
}
export default function PlacePhotos({ photos }) {
  const [opened, setOpened] = useState(null);
  const [cover, ...others] = photos;
  return (
    <div className={styles.photos}>
      <button
        type="button"
        className={[styles.frame, styles.cover].join(" ")}
        onClick={() => setOpened(0)}
      >
        <Image
          src={cover.path}
          alt={getAlt(cover) + " (ampliar)"}
          fill
          sizes="(max-width: 760px) 100vw, 720px"
          priority
          data-focus={cover.focus || undefined}
        />
      </button>
      {others.length > 0 && (
        <div className={styles.thumbs}>
          {others.slice(0, THUMBS).map((photo, index) => (
            <button
              key={photo.path}
              type="button"
              className={styles.frame}
              onClick={() => setOpened(index + 1)}
            >
              <Image
                src={photo.path}
                alt={getAlt(photo) + " (ampliar)"}
                fill
                sizes="180px"
                data-focus={photo.focus || undefined}
              />
            </button>
          ))}
          <button
            type="button"
            className={[styles.frame, styles.more].join(" ")}
            aria-label={`Ver as ${photos.length} fotos`}
            title={`Ver as ${photos.length} fotos`}
            onClick={() => setOpened(0)}
          >
            <Icon name="plus" size={24} />
          </button>
        </div>
      )}
      {opened !== null && (
        <Viewer
          photos={photos}
          start={opened}
          onClose={() => setOpened(null)}
        />
      )}
    </div>
  );
}
// No fim da página, na mesma ordem das fotos.
export function PhotoCredits({ photos }) {
  const credited = photos.filter((photo) => photo.credit);
  if (!credited.length) return null;
  return (
    <section className={detail.section}>
      <h2>Créditos das fotos</h2>
      <ol className={styles.credits}>
        {photos.map(
          (photo, index) =>
            photo.credit && (
              <li key={photo.path} value={index + 1}>
                {[photo.credit, photo.license].filter(Boolean).join(" · ")}
                {photo.source_url && (
                  <>
                    {" · "}
                    <TextLink href={photo.source_url}>Fonte</TextLink>
                  </>
                )}
              </li>
            ),
        )}
      </ol>
    </section>
  );
}

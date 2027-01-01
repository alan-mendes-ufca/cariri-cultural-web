import Link from "next/link";
import Image from "next/image";
import Icon from "./Icon";
import Motif from "./Motif";
import OpenStatus from "./OpenStatus";
import PriceLevel from "./PriceLevel";
import { categories, photoAuthor } from "./placeOptions";
import styles from "./PlaceCard.module.css";
export default function PlaceCard({ place }) {
  return (
    <Link
      href={"/lugares/" + encodeURIComponent(place.slug)}
      className={[styles.card, !place.photo && styles.withoutPhoto]
        .filter(Boolean)
        .join(" ")}
    >
      <div className={styles.media}>
        {place.photo ? (
          // O nome do lugar vem logo abaixo; repetir na foto seria ruído.
          <Image
            src={place.photo.path}
            alt=""
            fill
            sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, 340px"
            className={styles.photo}
            data-focus={place.photo.focus || undefined}
          />
        ) : (
          <Motif name={place.category} />
        )}
      </div>
      <div className={styles.content}>
        <span className={styles.category}>
          <Icon name={place.category} size={16} />
          {categories[place.category]} · {place.city}
        </span>
        <h2>{place.name}</h2>
        <p>{place.summary}</p>
        <div className={styles.meta}>
          <span className={styles.metaItem}>
            <Icon name="clock" size={16} />
            <OpenStatus status={place.open_status} />
          </span>
          <span className={styles.metaItem}>
            <Icon name="price" size={16} />
            <PriceLevel level={place.price_level} />
          </span>
        </div>
        {place.photo && (
          <small className={styles.credit}>
            Foto: {photoAuthor(place.photo.credit)} · {place.photo.license}
          </small>
        )}
      </div>
    </Link>
  );
}

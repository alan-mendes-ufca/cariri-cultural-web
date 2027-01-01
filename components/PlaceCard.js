import Link from "next/link";
import Image from "next/image";
import Icon from "./Icon";
import OpenStatus from "./OpenStatus";
import PriceLevel from "./PriceLevel";
import { categories, photoAuthor } from "./placeOptions";
import styles from "./PlaceCard.module.css";
export default function PlaceCard({ place }) {
  return (
    <Link
      href={"/lugares/" + encodeURIComponent(place.slug)}
      className={styles.card}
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
          />
        ) : (
          <div className={styles.placeholder} data-category={place.category}>
            <span className={styles.motif}>
              <Icon name={place.category} size={190} />
            </span>
            <h2>{place.name}</h2>
          </div>
        )}
        <span className={styles.category}>
          <Icon name={place.category} />
          {categories[place.category]}
        </span>
      </div>
      <div className={styles.content}>
        {place.photo && <h2>{place.name}</h2>}
        <span className={styles.city}>
          <Icon name="pin" size={16} />
          {place.city}
        </span>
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

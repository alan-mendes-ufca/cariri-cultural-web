import Link from "next/link";
import Image from "next/image";
import OpenStatus from "./OpenStatus";
import PriceLevel from "./PriceLevel";
import { categories } from "./placeOptions";
import styles from "./PlaceCard.module.css";
export default function PlaceCard({ place }) {
  return (
    <Link
      href={"/lugares/" + encodeURIComponent(place.slug)}
      className={styles.card}
    >
      {place.photo ? (
        <Image
          src={place.photo.path}
          alt={place.photo.alt || ""}
          width={640}
          height={360}
          className={styles.photo}
        />
      ) : (
        <div aria-hidden="true" className={styles.placeholder}>
          {place.name}
        </div>
      )}
      <div className={styles.content}>
        <h2>{place.name}</h2>
        <small>
          {categories[place.category]} · {place.city}
        </small>
        <p>{place.summary}</p>
        <div className="row">
          <OpenStatus status={place.open_status} />
          <PriceLevel level={place.price_level} />
        </div>
        {place.photo && (
          <small>
            {place.photo.credit} · {place.photo.license}
          </small>
        )}
      </div>
    </Link>
  );
}

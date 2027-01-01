import Image from "next/image";
import Link from "next/link";
import Icon from "./Icon";
import { formatPeriod } from "./dates";
import { getEntrance } from "./placeOptions";
import styles from "./Agenda.module.css";
export default function EventItem({ event, showDate, inset = false }) {
  return (
    <Link
      href={"/agenda/" + encodeURIComponent(event.slug)}
      className={[styles.item, inset && styles.inset].filter(Boolean).join(" ")}
    >
      {event.photo && (
        <span className={styles.photo}>
          <Image
            src={event.photo.path}
            alt=""
            fill
            sizes="96px"
            data-focus={event.photo.focus || undefined}
          />
        </span>
      )}
      <span className={styles.body}>
        <strong className={styles.when}>
          {showDate && showDate + " · "}
          {formatPeriod(event)}
        </strong>
        <span className={styles.title}>{event.title}</span>
        <span className={styles.meta}>
          <span>
            <Icon name="pin" size={16} />
            {[event.place?.name, event.city].filter(Boolean).join(" · ")}
          </span>
          <span>
            <Icon name="price" size={16} />
            {getEntrance(event)}
          </span>
        </span>
      </span>
    </Link>
  );
}

import { useState } from "react";
import { formatRelativeDay, formatTime } from "./dates";
import styles from "./PlaceCard.module.css";
export default function OpenStatus({ status, closedNote }) {
  const [now] = useState(Date.now);
  if (closedNote) return <span>{closedNote}</span>;
  if (!status || status.status === "unknown")
    return <span>Horário não informado</span>;
  const date = status.changes_at && new Date(status.changes_at);
  if (status.status === "open" && date && date.getTime() - now > 7 * 86400000)
    return <strong className={styles.open}>Aberto 24 horas</strong>;
  const time = date && formatTime(date);
  return status.status === "open" ? (
    <strong className={styles.open}>Aberto{time && " até " + time}</strong>
  ) : (
    <strong>
      Fechado
      {time && " · abre " + formatRelativeDay(date, now) + " às " + time}
    </strong>
  );
}

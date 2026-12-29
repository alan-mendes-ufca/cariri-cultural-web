import { useState } from "react";
import styles from "./PlaceCard.module.css";
const timeZone = "America/Fortaleza";
export default function OpenStatus({ status, closedNote }) {
  const [now] = useState(Date.now);
  if (closedNote) return <span>{closedNote}</span>;
  if (!status || status.status === "unknown")
    return <span>Horário não informado</span>;
  const date = status.changes_at && new Date(status.changes_at);
  if (status.status === "open" && date && date.getTime() - now > 7 * 86400000)
    return <strong className={styles.open}>Aberto 24 horas</strong>;
  const time =
    date &&
    date
      .toLocaleTimeString("pt-BR", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
      })
      .replace(":00", "h")
      .replace(":", "h");
  const weekday =
    date && date.toLocaleDateString("pt-BR", { timeZone, weekday: "long" });
  return status.status === "open" ? (
    <strong className={styles.open}>Aberto{time && " até " + time}</strong>
  ) : (
    <strong>Fechado{time && " · abre " + weekday + " às " + time}</strong>
  );
}

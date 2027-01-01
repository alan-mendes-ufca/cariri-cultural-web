import Motif from "components/Motif";
import styles from "./controls.module.css";
export default function EmptyState({ title, motif = "natureza", children }) {
  return (
    <section className={styles.empty} role="status">
      <span className={styles.emptyArt}>
        <Motif name={motif} />
      </span>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

import Motif from "components/Motif";
import styles from "./controls.module.css";
// Sem `motif`, mostra a lupa: é o caso de uma busca sem resultado.
export default function EmptyState({ title, motif, children }) {
  return (
    <section className={styles.empty} role="status">
      {motif ? (
        <span className={styles.emptyArt}>
          <Motif name={motif} />
        </span>
      ) : (
        <span className={styles.emptyIcon} aria-hidden="true">
          <span className={styles.searchIcon} />
        </span>
      )}
      <h2>{title}</h2>
      {children}
    </section>
  );
}

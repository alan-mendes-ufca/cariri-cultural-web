import styles from "./controls.module.css";
export default function EmptyState({ title, children }) {
  return (
    <section className={styles.empty} role="status">
      <span className={styles.emptyIcon} aria-hidden="true">
        <span className={styles.searchIcon} />
      </span>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

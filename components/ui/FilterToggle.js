import styles from "./controls.module.css";
export default function FilterToggle({ children, active, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={[styles.toggle, active && styles.active]
        .filter(Boolean)
        .join(" ")}
    >
      <span className={styles.toggleMark} aria-hidden="true">
        {active ? "✓" : ""}
      </span>
      {children}
    </button>
  );
}

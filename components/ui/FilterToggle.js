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
      {active ? "✓ " : ""}
      {children}
    </button>
  );
}

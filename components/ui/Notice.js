import styles from "./controls.module.css";
export default function Notice({ children, variant = "info" }) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={[styles.notice, styles[variant]].filter(Boolean).join(" ")}
    >
      <span className={styles.noticeIcon} aria-hidden="true">
        {variant === "success" ? "✓" : variant === "error" ? "!" : "i"}
      </span>
      <div className={styles.noticeBody}>{children}</div>
    </div>
  );
}

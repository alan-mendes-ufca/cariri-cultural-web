import Link from "next/link";
import styles from "./controls.module.css";
export default function Button({
  children,
  variant = "primary",
  href,
  type = "button",
  onClick,
  disabled,
  // Obrigatório em `variant="icon"`, que não tem texto.
  label,
}) {
  const style = [styles.button, variant !== "primary" && styles[variant]]
    .filter(Boolean)
    .join(" ");
  return href ? (
    <Link href={href} className={style}>
      {children}
    </Link>
  ) : (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={style}
      aria-label={label}
      title={label}
    >
      {children}
    </button>
  );
}

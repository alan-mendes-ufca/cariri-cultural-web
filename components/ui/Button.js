import Link from "next/link";
import styles from "./controls.module.css";
export default function Button({
  children,
  variant = "primary",
  href,
  type = "button",
  onClick,
  disabled,
}) {
  const style = [styles.button, variant === "secondary" && styles.secondary]
    .filter(Boolean)
    .join(" ");
  return href ? (
    <Link href={href} className={style}>
      {children}
    </Link>
  ) : (
    <button type={type} onClick={onClick} disabled={disabled} className={style}>
      {children}
    </button>
  );
}

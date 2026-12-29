import Link from "next/link";
import styles from "./controls.module.css";
export default function TextLink({ href, children }) {
  return (
    <Link href={href} className={styles.link}>
      {children}
    </Link>
  );
}

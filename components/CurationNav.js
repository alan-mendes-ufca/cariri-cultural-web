import Link from "next/link";
import { useRouter } from "next/router";
import styles from "./Curation.module.css";
const sections = [
  ["/curadoria", "Lugares"],
  ["/curadoria/eventos", "Eventos"],
  ["/curadoria/relatos", "Relatos"],
  ["/curadoria/convites", "Convites"],
];
export default function CurationNav() {
  const { pathname } = useRouter();
  return (
    <nav aria-label="Curadoria" className={styles.tabs}>
      {sections.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

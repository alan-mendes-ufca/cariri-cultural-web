import Link from "next/link";
import styles from "./Curation.module.css";
// Um grupo vazio não aparece.
export default function CurationList({ title, note, items }) {
  if (!items.length) return null;
  return (
    <section className="stack">
      <div className={styles.groupHeading}>
        <h2>
          {title} ({items.length})
        </h2>
        {note && <p className="formNote">{note}</p>}
      </div>
      <ul className={styles.list}>
        {items.map(({ href, name, description, missing }) => (
          <li key={href}>
            <Link href={href}>{name}</Link>
            <small>{description}</small>
            {missing && <p>{missing}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

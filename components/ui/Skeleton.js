import styles from "./controls.module.css";
export default function Skeleton() {
  return (
    <div role="status" className={styles.skeleton}>
      <small>Carregando…</small>
      <span aria-hidden="true" />
      <span aria-hidden="true" />
      <span aria-hidden="true" />
    </div>
  );
}

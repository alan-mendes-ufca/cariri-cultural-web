import styles from "./controls.module.css";
// O contorno imita o conteúdo que vem, para a tela não pular.
const shapes = { cards: 6, list: 4, page: 3 };
export default function Skeleton({ variant = "page" }) {
  return (
    <div role="status" className={styles.skeleton}>
      <small>Carregando…</small>
      <div className={styles[variant]} aria-hidden="true">
        {Array.from({ length: shapes[variant] }, (_, index) => (
          <span key={index} />
        ))}
      </div>
    </div>
  );
}

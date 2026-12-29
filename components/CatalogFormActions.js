import { useRouter } from "next/router";
import { ApiError } from "./ApiState";
import Button from "./ui/Button";
import Notice from "./ui/Notice";
import styles from "./Curation.module.css";
export default function CatalogFormActions({ form, isNew }) {
  const router = useRouter();
  const { error, busy, dirty, published, save } = form;
  const success =
    form.success ||
    (router.query.salvo && !dirty && !published && "Rascunho salvo.");
  return (
    <div className={styles.formActions}>
      {error && <ApiError error={error} />}
      {success && !error && <Notice variant="success">{success}</Notice>}
      <div className={styles.buttons}>
        <span className={styles.formState}>
          {published ? "Publicado" : "Rascunho"}
          {dirty && " · alterações não salvas"}
        </span>
        <Button
          variant="secondary"
          disabled={busy}
          onClick={(event) => {
            // Despublicar vale mesmo com um campo incompleto na tela.
            if (published || event.currentTarget.form.reportValidity())
              save(!published);
          }}
        >
          {published ? "Despublicar" : "Publicar"}
        </Button>
        <Button type="submit" disabled={busy || (!isNew && !dirty)}>
          {busy ? "Salvando…" : "Salvar"}
        </Button>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useRouter } from "next/router";
import CurationNav from "components/CurationNav";
import PageLayout from "components/PageLayout";
import useApi, { api, loginPath } from "components/useApi";
import ApiState, { ApiError } from "components/ApiState";
import Button from "components/ui/Button";
import EmptyState from "components/ui/EmptyState";
import TextLink from "components/ui/TextLink";
import { formatShortDay } from "components/dates";
import styles from "components/Curation.module.css";
const kinds = {
  wrong_data: "Dado errado",
  missing_place: "Lugar sugerido",
  feedback: "Comentário",
};
function Reports() {
  const router = useRouter();
  const request = useApi("/reports");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null);
  async function resolve(id) {
    setBusy(id);
    setError(null);
    try {
      await api("/reports/" + id, {
        method: "PATCH",
        body: { resolved: true },
      });
      await request.mutate();
    } catch (error) {
      if (error.status === 401) await router.replace(loginPath(router.asPath));
      else setError(error);
    } finally {
      setBusy(null);
    }
  }
  return (
    <div className="stack">
      <header className="pageHeading">
        <h1>Curadoria</h1>
      </header>
      <CurationNav />
      <h2>Relatos abertos</h2>
      {error && <ApiError error={error} />}
      <ApiState request={request}>
        {request.empty ? (
          <EmptyState title="Nenhum relato aberto." />
        ) : (
          request.data?.map((report) => (
            <article
              className={["panel", styles.report].join(" ")}
              key={report.id}
            >
              <small>
                {kinds[report.kind]} · {report.username || "Conta excluída"} ·{" "}
                {formatShortDay(report.created_at)}
              </small>
              <p>{report.message}</p>
              <div className="row">
                {report.place && (
                  <TextLink href={"/curadoria/lugares/" + report.place.slug}>
                    Editar {report.place.name}
                  </TextLink>
                )}
                {report.event && (
                  <TextLink href={"/curadoria/eventos/" + report.event.slug}>
                    Editar {report.event.title}
                  </TextLink>
                )}
                <Button
                  variant="secondary"
                  disabled={busy === report.id}
                  onClick={() => resolve(report.id)}
                >
                  Marcar como resolvido
                </Button>
              </div>
            </article>
          ))
        )}
      </ApiState>
    </div>
  );
}
export default function Relatos() {
  return (
    <PageLayout title="Relatos" access="curator">
      <Reports />
    </PageLayout>
  );
}

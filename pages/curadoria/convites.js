import { useState } from "react";
import { useRouter } from "next/router";
import CurationNav from "components/CurationNav";
import PageLayout from "components/PageLayout";
import useApi, { api, loginPath } from "components/useApi";
import ApiState, { ApiError } from "components/ApiState";
import Button from "components/ui/Button";
import TextField from "components/ui/TextField";
import Notice from "components/ui/Notice";
import EmptyState from "components/ui/EmptyState";
import styles from "components/AccountViews.module.css";
function date(value) {
  return new Date(value).toLocaleDateString("pt-BR", {
    timeZone: "America/Fortaleza",
  });
}
function Invitations() {
  const router = useRouter();
  const request = useApi("/invitations");
  const [note, setNote] = useState("");
  const [created, setCreated] = useState(null);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function create(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage("");
    try {
      const invitation = await api("/invitations", {
        method: "POST",
        body: { note },
      });
      setCreated(invitation);
      setNote("");
      await request.mutate();
    } catch (error) {
      if (error.status === 401) await router.replace(loginPath(router.asPath));
      else setError(error);
    } finally {
      setBusy(false);
    }
  }
  async function copy(url) {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Link copiado.");
    } catch {
      setMessage("Selecione o endereço do convite e copie manualmente.");
    }
  }
  return (
    <div className="stack">
      <header className="pageHeading">
        <h1>Curadoria</h1>
      </header>
      <CurationNav />
      <form className="panel" onSubmit={create}>
        <h2 className={styles.formTitle}>Criar convite</h2>
        <TextField
          label="Anotação (opcional)"
          maxLength={60}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        {error && <ApiError error={error} />}
        <div className={styles.actions}>
          <Button type="submit" disabled={busy}>
            {busy ? "Criando…" : "Criar convite"}
          </Button>
        </div>
      </form>
      {created && (
        <section className="panel stack">
          <h2>Convite criado</h2>
          <div className={styles.invitationLink}>
            <TextField label="Link do convite" value={created.url} readOnly />
            <Button variant="secondary" onClick={() => copy(created.url)}>
              Copiar link
            </Button>
          </div>
          <small>Válido até {date(created.expires_at)}</small>
        </section>
      )}
      {message && <Notice>{message}</Notice>}
      <section className="stack">
        <div className="sectionHeading">
          <h2>Convites enviados</h2>
          {request.data && (
            <small>
              {request.data.length}{" "}
              {request.data.length === 1 ? "convite" : "convites"}
            </small>
          )}
        </div>
        <ApiState request={request}>
          {request.empty ? (
            <EmptyState title="Nenhum convite criado." />
          ) : (
            request.data?.map((invitation) => (
              <article
                className={["panel", styles.invitation].join(" ")}
                key={invitation.id}
              >
                <div className="sectionHeading">
                  <h2>{invitation.note || "Convite sem anotação"}</h2>
                  <span
                    className={[
                      styles.status,
                      !invitation.used_at &&
                        (new Date(invitation.expires_at) <= new Date()
                          ? styles.expired
                          : styles.available),
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {invitation.used_at
                      ? "Usado"
                      : new Date(invitation.expires_at) <= new Date()
                        ? "Vencido"
                        : "Disponível"}
                  </span>
                </div>
                {invitation.used_by && (
                  <small>Usado por {invitation.used_by}</small>
                )}
                <small>
                  Criado em {date(invitation.created_at)} · Válido até{" "}
                  {date(invitation.expires_at)}
                  {invitation.used_at &&
                    " · Usado em " + date(invitation.used_at)}
                </small>
                {!invitation.used_at &&
                  new Date(invitation.expires_at) > new Date() && (
                    <div className={styles.invitationLink}>
                      <TextField
                        label="Link do convite"
                        value={invitation.url}
                        readOnly
                      />
                      <Button
                        variant="secondary"
                        onClick={() => copy(invitation.url)}
                      >
                        Copiar link
                      </Button>
                    </div>
                  )}
              </article>
            ))
          )}
        </ApiState>
      </section>
    </div>
  );
}
export default function Convites() {
  return (
    <PageLayout title="Convites" access="curator">
      <Invitations />
    </PageLayout>
  );
}

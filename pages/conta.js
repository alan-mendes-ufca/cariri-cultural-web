import { useState } from "react";
import { useRouter } from "next/router";
import { useSWRConfig } from "swr";
import PageLayout from "components/PageLayout";
import { api, loginPath } from "components/useApi";
import { ApiError } from "components/ApiState";
import Button from "components/ui/Button";
import Notice from "components/ui/Notice";
import ReportButton from "components/ReportButton";
import PasswordField from "components/PasswordField";
import styles from "components/AccountViews.module.css";
function Account({ user }) {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  async function act(event, logout = false) {
    event?.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(false);
    try {
      if (logout) {
        await api("/sessions", { method: "DELETE" });
        await mutate(() => true, undefined, { revalidate: false });
        await router.replace("/");
        await mutate("/user");
      } else {
        await api("/users/" + encodeURIComponent(user.username), {
          method: "PATCH",
          body: { password },
        });
        setPassword("");
        setSuccess(true);
      }
    } catch (error) {
      if (error.status === 401) await router.replace(loginPath(router.asPath));
      else setError(error);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="stack">
      <header className="pageHeading">
        <h1>Conta</h1>
      </header>
      <section className={["panel", styles.profile].join(" ")}>
        <div className={styles.profileHeader}>
          <span className={styles.avatar} aria-hidden="true">
            {user.username.slice(0, 1).toUpperCase()}
          </span>
          <h2>Seus dados</h2>
        </div>
        <dl className={styles.data}>
          <div>
            <dt>Nome de usuário</dt>
            <dd>{user.username}</dd>
          </div>
          <div>
            <dt>E-mail</dt>
            <dd>{user.email}</dd>
          </div>
        </dl>
      </section>
      <form className="panel" onSubmit={act}>
        <h2 className={styles.formTitle}>Trocar senha</h2>
        <PasswordField
          newPassword
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {success && <Notice variant="success">Senha alterada.</Notice>}
        {error && <ApiError error={error} />}
        <div className={styles.actions}>
          <Button type="submit" disabled={busy}>
            Trocar senha
          </Button>
        </div>
      </form>
      <div className={styles.actions}>
        <ReportButton kind="feedback">Enviar um comentário</ReportButton>
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() => act(null, true)}
        >
          Sair
        </Button>
      </div>
    </div>
  );
}
export default function Conta() {
  return (
    <PageLayout title="Conta" access="account">
      {(user) => <Account user={user} />}
    </PageLayout>
  );
}

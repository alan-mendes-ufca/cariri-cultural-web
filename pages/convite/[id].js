import { useState } from "react";
import { useRouter } from "next/router";
import { useSWRConfig } from "swr";
import PageLayout from "components/PageLayout";
import useApi, { api } from "components/useApi";
import ApiState, { ApiError } from "components/ApiState";
import Button from "components/ui/Button";
import TextField from "components/ui/TextField";
import Notice from "components/ui/Notice";
import Skeleton from "components/ui/Skeleton";
import PasswordField from "components/PasswordField";
export default function Convite() {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const id = router.query.id;
  const request = useApi(
    typeof id === "string" ? "/invitations/" + encodeURIComponent(id) : null,
    { anonymous: true },
  );
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api("/users", {
        method: "POST",
        body: { invitation_id: id, username, email, password },
      });
      await mutate(
        (key) => key !== "/invitations/" + encodeURIComponent(id),
        undefined,
        { revalidate: false },
      );
      await mutate("/user");
      await router.replace("/");
    } catch (error) {
      setError(error);
    } finally {
      setBusy(false);
    }
  }
  const invalid = request.error?.status === 404 || error?.status === 404;
  return (
    <PageLayout title="Aceitar convite">
      <h1>Aceitar convite</h1>
      {invalid ? (
        <Notice variant="error">
          Este convite não vale mais. Peça um novo a quem te convidou.
        </Notice>
      ) : !router.isReady ? (
        <Skeleton />
      ) : (
        <ApiState request={request}>
          <form className="panel" onSubmit={submit}>
            <TextField
              label="Nome de usuário"
              autoComplete="username"
              required
              minLength={3}
              maxLength={30}
              hint="De 3 a 30 letras ou números."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <TextField
              label="E-mail"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <PasswordField
              newPassword
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {error && <ApiError error={error} />}
            <Button type="submit" disabled={busy}>
              {busy ? "Criando conta…" : "Criar conta"}
            </Button>
          </form>
        </ApiState>
      )}
    </PageLayout>
  );
}

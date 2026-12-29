import { useState } from "react";
import { useRouter } from "next/router";
import { useSWRConfig } from "swr";
import PageLayout from "components/PageLayout";
import { api, safeNext } from "components/useApi";
import { ApiError } from "components/ApiState";
import Button from "components/ui/Button";
import TextField from "components/ui/TextField";
import PasswordField from "components/PasswordField";
export default function Entrar() {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api("/sessions", { method: "POST", body: { email, password } });
      await mutate(() => true, undefined, { revalidate: false });
      await mutate("/user");
      await router.replace(safeNext(router.query.next));
    } catch (error) {
      setError(error);
    } finally {
      setBusy(false);
    }
  }
  return (
    <PageLayout title="Entrar">
      <h1>Entrar</h1>
      <form className="panel" onSubmit={submit}>
        <TextField
          label="E-mail"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <PasswordField
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <ApiError error={error} />}
        <Button type="submit" disabled={busy}>
          {busy ? "Entrando…" : "Entrar"}
        </Button>
        <p>Esqueceu a senha? Fale com quem te convidou.</p>
      </form>
    </PageLayout>
  );
}

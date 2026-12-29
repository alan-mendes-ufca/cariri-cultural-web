import { useState } from "react";
import { useRouter } from "next/router";
import { api, loginPath } from "./useApi";
import { ApiError } from "./ApiState";
import Button from "./ui/Button";
import Dialog from "./ui/Dialog";
import Notice from "./ui/Notice";
import TextArea from "./ui/TextArea";
const texts = {
  wrong_data: {
    title: "Algo errado aqui?",
    label: "O que está errado ou faltando?",
  },
  missing_place: {
    title: "Sugerir um lugar",
    label: "Qual lugar, e em que cidade?",
  },
  feedback: { title: "Conte pra gente", label: "Sua mensagem" },
};
export default function ReportDialog({
  open,
  onClose,
  kind,
  placeSlug,
  eventSlug,
  initialMessage = "",
}) {
  const router = useRouter();
  const [message, setMessage] = useState(initialMessage);
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const { title, label } = texts[kind];
  async function send(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api("/reports", {
        method: "POST",
        body: { kind, message, place_slug: placeSlug, event_slug: eventSlug },
      });
      setSent(true);
    } catch (error) {
      if (error.status === 401) await router.replace(loginPath(router.asPath));
      else setError(error);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      {sent ? (
        <Notice variant="success">
          Obrigado! A curadoria vai conferir antes de mudar qualquer coisa.
        </Notice>
      ) : (
        <form onSubmit={send}>
          <TextArea
            label={label}
            required
            maxLength={1000}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          {error && <ApiError error={error} />}
          <Button type="submit" disabled={busy}>
            {busy ? "Enviando…" : "Enviar"}
          </Button>
        </form>
      )}
    </Dialog>
  );
}

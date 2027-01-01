import { useState } from "react";
import Button from "./ui/Button";
export default function ShareButton({ title }) {
  const [result, setResult] = useState("");
  async function share() {
    const url = window.location.origin + window.location.pathname;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setResult("Link copiado.");
    } catch (error) {
      // Quem fecha a janela de compartilhar desistiu; não é um erro.
      if (error.name !== "AbortError")
        setResult("Não foi possível copiar. Copie o endereço do navegador.");
    }
  }
  return (
    <div className="row">
      <Button variant="secondary" onClick={share}>
        Compartilhar
      </Button>
      <small role="status">{result}</small>
    </div>
  );
}

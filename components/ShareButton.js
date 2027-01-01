import { useEffect, useState } from "react";
import Button from "./ui/Button";
import Icon from "./Icon";
import styles from "./ShareButton.module.css";
export default function ShareButton({ title }) {
  const [result, setResult] = useState("");
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(""), 4000);
    return () => clearTimeout(timer);
  }, [result]);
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
    <div className={styles.share}>
      <Button variant="icon" label="Compartilhar" onClick={share}>
        <Icon name="share" size={20} />
      </Button>
      <span role="status" className={styles.result}>
        {result}
      </span>
    </div>
  );
}

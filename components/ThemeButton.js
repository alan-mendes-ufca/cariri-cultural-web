import styles from "./ThemeButton.module.css";
// `_document.js` lê a mesma chave antes de desenhar a página.
const KEY = "theme";
function toggle() {
  const root = document.documentElement;
  const system = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
  const next = (root.dataset.theme || system) === "dark" ? "light" : "dark";
  // Igual ao sistema, não há o que guardar: a página volta a segui-lo.
  const followsSystem = next === system;
  if (followsSystem) delete root.dataset.theme;
  else root.dataset.theme = next;
  try {
    if (followsSystem) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch {
    // Sem armazenamento, a escolha vale até a página ser recarregada.
  }
}
export default function ThemeButton() {
  return (
    <button
      type="button"
      className={styles.button}
      onClick={toggle}
      aria-label="Trocar entre tema claro e escuro"
      title="Trocar entre tema claro e escuro"
    >
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path
          className={styles.moon}
          d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"
        />
        <path
          className={styles.sun}
          d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
        />
      </svg>
    </button>
  );
}

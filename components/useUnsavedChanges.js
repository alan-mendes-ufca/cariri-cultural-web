import { useEffect } from "react";
import { useRouter } from "next/router";
const message = "Há alterações não salvas. Sair mesmo assim?";
// Pergunta antes de fechar a aba, seguir um link ou voltar.
export default function useUnsavedChanges(dirty) {
  const router = useRouter();
  useEffect(() => {
    if (!dirty) return;
    const currentState = window.history.state;
    const currentPath = router.asPath;
    function handleUnload(event) {
      event.preventDefault();
    }
    function handleClick(event) {
      const link = event.target.closest?.("a[href]");
      if (!link || link.target === "_blank" || event.ctrlKey || event.metaKey)
        return;
      if (!window.confirm(message)) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", handleUnload);
    document.addEventListener("click", handleClick, true);
    router.beforePopState(() => {
      if (window.confirm(message)) return true;
      // O navegador já trocou o endereço: põe de volta o desta tela.
      window.history.pushState(currentState, "", currentPath);
      return false;
    });
    return () => {
      window.removeEventListener("beforeunload", handleUnload);
      document.removeEventListener("click", handleClick, true);
      router.beforePopState(() => true);
    };
  }, [dirty, router]);
}

import PageLayout from "components/PageLayout";
import Button from "components/ui/Button";
import EmptyState from "components/ui/EmptyState";
export default function NotFound() {
  return (
    <PageLayout title="Página não encontrada">
      <EmptyState motif="natureza" title="Esta página não existe.">
        <p>O endereço pode ter mudado. O catálogo continua no lugar.</p>
        <Button href="/">Ver lugares</Button>
        <Button href="/agenda" variant="secondary">
          Ver a agenda
        </Button>
      </EmptyState>
    </PageLayout>
  );
}

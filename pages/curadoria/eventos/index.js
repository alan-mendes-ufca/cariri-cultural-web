import CurationList from "components/CurationList";
import CurationNav from "components/CurationNav";
import PageLayout from "components/PageLayout";
import useApi from "components/useApi";
import ApiState from "components/ApiState";
import Button from "components/ui/Button";
import EmptyState from "components/ui/EmptyState";
import {
  addDays,
  formatPeriod,
  formatShortDay,
  lastsDays,
  localDate,
} from "components/dates";
import { fieldLabels } from "components/placeOptions";
function toItem(event) {
  const missing = event.missing_required_fields.map((key) => fieldLabels[key]);
  return {
    href: "/curadoria/eventos/" + event.slug,
    name: event.title,
    description: [
      !lastsDays(event) && formatShortDay(event.starts_at),
      formatPeriod(event),
      event.place?.name,
      event.city,
    ]
      .filter(Boolean)
      .join(" · "),
    missing: missing.length
      ? "Para publicar, falta: " + missing.join(", ") + "."
      : "",
  };
}
function Events() {
  const today = localDate();
  const drafts = useApi("/events?unpublished=true");
  const published = useApi(
    "/events?from=" + today + "&to=" + addDays(today, 365),
  );
  return (
    <div className="stack">
      <div className="sectionHeading">
        <h1>Curadoria</h1>
        <Button href="/curadoria/eventos/novo">Novo evento</Button>
      </div>
      <CurationNav />
      <ApiState request={drafts}>
        <ApiState request={published}>
          {drafts.empty && published.empty && (
            <EmptyState title="Nenhum evento em rascunho ou por vir." />
          )}
          <CurationList
            title="Rascunhos"
            note="Só a curadoria vê."
            items={(drafts.data || []).map(toItem)}
          />
          <CurationList
            title="Publicados"
            note="Um evento sai desta lista quando termina."
            items={(published.data || []).map(toItem)}
          />
        </ApiState>
      </ApiState>
    </div>
  );
}
export default function Eventos() {
  return (
    <PageLayout title="Eventos da curadoria" access="curator">
      <Events />
    </PageLayout>
  );
}

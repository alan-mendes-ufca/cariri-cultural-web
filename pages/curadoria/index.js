import CurationList from "components/CurationList";
import CurationNav from "components/CurationNav";
import PageLayout from "components/PageLayout";
import useApi from "components/useApi";
import ApiState from "components/ApiState";
import Button from "components/ui/Button";
import EmptyState from "components/ui/EmptyState";
import { categories, fieldLabels } from "components/placeOptions";
function toItem(place) {
  const required = place.missing_required_fields.map((key) => fieldLabels[key]);
  const optional = place.missing_fields.map((key) => fieldLabels[key]);
  return {
    href: "/curadoria/lugares/" + place.slug,
    name: place.name,
    description: categories[place.category] + " · " + place.city,
    missing: [
      required.length && "Para publicar, falta: " + required.join(", ") + ".",
      optional.length && "Não informado: " + optional.join(", ") + ".",
    ]
      .filter(Boolean)
      .join(" "),
  };
}
function Places() {
  const drafts = useApi("/places?unpublished=true");
  const published = useApi("/places");
  const outdated = published.data?.filter((place) => place.is_outdated) || [];
  const current = published.data?.filter((place) => !place.is_outdated) || [];
  return (
    <div className="stack">
      <div className="sectionHeading">
        <h1>Curadoria</h1>
        <Button href="/curadoria/lugares/novo">Novo lugar</Button>
      </div>
      <CurationNav />
      <ApiState request={drafts}>
        <ApiState request={published}>
          {drafts.empty && published.empty && (
            <EmptyState title="Nenhum lugar cadastrado." />
          )}
          <CurationList
            title="Rascunhos"
            note="Só a curadoria vê."
            items={(drafts.data || []).map(toItem)}
          />
          <CurationList
            title="Verificados há mais de 180 dias"
            note="A página avisa que pode ter mudado."
            items={outdated.map(toItem)}
          />
          <CurationList
            title="Publicados com lacunas"
            items={current
              .filter((place) => place.missing_fields.length)
              .map(toItem)}
          />
          <CurationList
            title="Publicados e completos"
            items={current
              .filter((place) => !place.missing_fields.length)
              .map(toItem)}
          />
        </ApiState>
      </ApiState>
    </div>
  );
}
export default function Curadoria() {
  return (
    <PageLayout title="Curadoria" access="curator">
      <Places />
    </PageLayout>
  );
}

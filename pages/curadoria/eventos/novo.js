import Link from "next/link";
import EventForm from "components/EventForm";
import PageLayout from "components/PageLayout";
import useApi from "components/useApi";
import ApiState from "components/ApiState";
import detail from "components/PlaceDetails.module.css";
function NewEvent() {
  const places = useApi("/places");
  return (
    <div className="stack">
      <header className={detail.heading}>
        <Link href="/curadoria/eventos" className={detail.back}>
          ← Eventos
        </Link>
        <h1>Novo evento</h1>
      </header>
      <ApiState request={places}>
        {places.data && <EventForm places={places.data} />}
      </ApiState>
    </div>
  );
}
export default function NovoEvento() {
  return (
    <PageLayout title="Novo evento" access="curator">
      <NewEvent />
    </PageLayout>
  );
}

import Link from "next/link";
import { useRouter } from "next/router";
import EventForm from "components/EventForm";
import PageLayout from "components/PageLayout";
import useApi from "components/useApi";
import ApiState from "components/ApiState";
import TextLink from "components/ui/TextLink";
import detail from "components/PlaceDetails.module.css";
function EditEvent() {
  const { query } = useRouter();
  const places = useApi("/places");
  const request = useApi(
    typeof query.slug === "string"
      ? "/events/" + encodeURIComponent(query.slug)
      : null,
  );
  return (
    <ApiState request={request}>
      <ApiState request={places}>
        {request.data && places.data && (
          <div className="stack">
            <header className={detail.heading}>
              <Link href="/curadoria/eventos" className={detail.back}>
                ← Eventos
              </Link>
              <h1>{request.data.title}</h1>
              <p>
                <TextLink href={"/agenda/" + request.data.slug}>
                  Ver a página
                </TextLink>
              </p>
            </header>
            <EventForm
              key={request.data.slug}
              event={request.data}
              places={places.data}
            />
          </div>
        )}
      </ApiState>
    </ApiState>
  );
}
export default function EditarEvento() {
  return (
    <PageLayout title="Editar evento" access="curator">
      <EditEvent />
    </PageLayout>
  );
}

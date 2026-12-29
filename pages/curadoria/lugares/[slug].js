import Link from "next/link";
import { useRouter } from "next/router";
import PageLayout from "components/PageLayout";
import PlaceForm from "components/PlaceForm";
import useApi from "components/useApi";
import ApiState from "components/ApiState";
import TextLink from "components/ui/TextLink";
import detail from "components/PlaceDetails.module.css";
function EditPlace() {
  const { query } = useRouter();
  const request = useApi(
    typeof query.slug === "string"
      ? "/places/" + encodeURIComponent(query.slug)
      : null,
  );
  return (
    <ApiState request={request}>
      {request.data && (
        <div className="stack">
          <header className={detail.heading}>
            <Link href="/curadoria" className={detail.back}>
              ← Curadoria
            </Link>
            <h1>{request.data.name}</h1>
            <p>
              <TextLink href={"/lugares/" + request.data.slug}>
                Ver a página
              </TextLink>
            </p>
          </header>
          <PlaceForm key={request.data.slug} place={request.data} />
        </div>
      )}
    </ApiState>
  );
}
export default function EditarLugar() {
  return (
    <PageLayout title="Editar lugar" access="curator">
      <EditPlace />
    </PageLayout>
  );
}

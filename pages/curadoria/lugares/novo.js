import Link from "next/link";
import PageLayout from "components/PageLayout";
import PlaceForm from "components/PlaceForm";
import detail from "components/PlaceDetails.module.css";
export default function NovoLugar() {
  return (
    <PageLayout title="Novo lugar" access="curator">
      <div className="stack">
        <header className={detail.heading}>
          <Link href="/curadoria" className={detail.back}>
            ← Curadoria
          </Link>
          <h1>Novo lugar</h1>
        </header>
        <PlaceForm />
      </div>
    </PageLayout>
  );
}

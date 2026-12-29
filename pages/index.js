import { useEffect } from "react";
import { useRouter } from "next/router";
import PageLayout, { useCurrentUser } from "components/PageLayout";
import { Presentation } from "components/AccessLayout";
import ReportButton from "components/ReportButton";
import Banner from "components/Banner";
import useApi, { loginPath } from "components/useApi";
import ApiState, { ApiError } from "components/ApiState";
import Button from "components/ui/Button";
import TextField from "components/ui/TextField";
import Select from "components/ui/Select";
import FilterToggle from "components/ui/FilterToggle";
import EmptyState from "components/ui/EmptyState";
import Skeleton from "components/ui/Skeleton";
import PlaceCard from "components/PlaceCard";
import { cities, categories, prices } from "components/placeOptions";
import styles from "components/PlaceCard.module.css";
const keys = ["q", "city", "category", "max_price", "open_now"];
function Places() {
  const router = useRouter();
  const filters = Object.fromEntries(
    keys
      .filter(
        (key) => typeof router.query[key] === "string" && router.query[key],
      )
      .map((key) => [key, router.query[key]]),
  );
  const request = useApi(
    router.isReady ? "/places?" + new URLSearchParams(filters) : null,
  );
  function change(key, value) {
    const query = { ...filters };
    if (value) query[key] = value;
    else delete query[key];
    router.push({ pathname: "/", query }, undefined, {
      shallow: true,
      scroll: false,
    });
  }
  function clear() {
    router.push("/", undefined, { shallow: true, scroll: false });
  }
  const all = { value: "", label: "Todos" };
  return (
    <div className="stack">
      <Banner title="Lugares">
        Cultura, fé, natureza e comida para descobrir no Cariri.
      </Banner>
      <section
        className={styles.discovery}
        aria-label="Buscar e filtrar lugares"
      >
        <form
          className={styles.searchForm}
          onSubmit={(event) => {
            event.preventDefault();
            change("q", new FormData(event.currentTarget).get("q"));
          }}
        >
          <TextField
            label="Busque por nome, cidade ou assunto"
            variant="search"
            placeholder="Ex.: museu, Crato, trilha"
            key={filters.q || ""}
            name="q"
            defaultValue={filters.q || ""}
            maxLength={60}
          />
          <Button type="submit">Buscar</Button>
        </form>
        <div className={styles.filters}>
          <Select
            filter
            label="Cidade"
            value={filters.city || ""}
            onChange={(e) => change("city", e.target.value)}
            options={[
              all,
              ...cities.map((city) => ({ value: city, label: city })),
            ]}
          />
          <Select
            filter
            label="Tipo"
            value={filters.category || ""}
            onChange={(e) => change("category", e.target.value)}
            options={[
              all,
              ...Object.entries(categories).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
          />
          <Select
            filter
            label="Preço"
            value={filters.max_price || ""}
            onChange={(e) => change("max_price", e.target.value)}
            options={[
              all,
              ...prices.map((label, index) => ({
                value: String(index),
                label,
              })),
            ]}
          />
          <FilterToggle
            active={filters.open_now === "true"}
            onClick={() => change("open_now", filters.open_now ? "" : "true")}
          >
            Aberto agora
          </FilterToggle>
        </div>
      </section>
      <ApiState request={request}>
        <div className={styles.resultsHeader}>
          <p role="status">
            {request.data?.length ?? 0}{" "}
            {request.data?.length === 1 ? "lugar" : "lugares"}
          </p>
          {Object.keys(filters).length > 0 && (
            <Button variant="secondary" onClick={clear}>
              Limpar filtros
            </Button>
          )}
        </div>
        {request.empty ? (
          <EmptyState
            title={
              filters.q
                ? "Não encontramos ‘" + filters.q + "’."
                : "Nenhum lugar encontrado."
            }
          >
            {Object.keys(filters).length > 0 ? (
              <Button variant="secondary" onClick={clear}>
                Limpar filtros
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => request.mutate()}>
                Tentar de novo
              </Button>
            )}
            {filters.q && (
              <ReportButton
                key={filters.q}
                variant="link"
                kind="missing_place"
                initialMessage={filters.q}
              >
                Sugerir este lugar
              </ReportButton>
            )}
          </EmptyState>
        ) : (
          <div className={styles.grid}>
            {request.data?.map((place) => (
              <PlaceCard key={place.slug} place={place} />
            ))}
          </div>
        )}
      </ApiState>
    </div>
  );
}
export default function Home() {
  const session = useCurrentUser();
  const router = useRouter();
  const anonymous = session.error?.status === 403;
  useEffect(() => {
    if (session.expired && router.isReady)
      router.replace(loginPath(router.asPath));
  }, [session.expired, router]);
  return (
    <PageLayout wide>
      {session.loading || session.expired ? (
        <Skeleton />
      ) : session.data && !session.error ? (
        <Places />
      ) : session.error && !anonymous ? (
        <ApiError error={session.error} retry={session.mutate} />
      ) : (
        <Presentation />
      )}
    </PageLayout>
  );
}

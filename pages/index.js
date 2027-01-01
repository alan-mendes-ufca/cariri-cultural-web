import Icon from "components/Icon";
import { useRouter } from "next/router";
import PageLayout from "components/PageLayout";
import ReportButton from "components/ReportButton";
import Banner from "components/Banner";
import useApi from "components/useApi";
import ApiState from "components/ApiState";
import Button from "components/ui/Button";
import TextField from "components/ui/TextField";
import Select from "components/ui/Select";
import FilterToggle from "components/ui/FilterToggle";
import EmptyState from "components/ui/EmptyState";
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
            change("q", new FormData(event.currentTarget).get("q").trim());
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
        <div
          className={styles.categories}
          role="group"
          aria-label="Tipo de lugar"
        >
          {Object.entries(categories).map(([value, label]) => {
            const active = filters.category === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => change("category", active ? "" : value)}
              >
                <Icon name={value} size={22} />
                {label}
                {active && <span aria-hidden="true">✓</span>}
              </button>
            );
          })}
        </div>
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
        {Object.keys(filters).length > 0 && (
          <div className={styles.reset}>
            <Button variant="link" onClick={clear}>
              Limpar filtros ({Object.keys(filters).length})
            </Button>
          </div>
        )}
      </section>
      <ApiState request={request}>
        <div className={styles.resultsHeader}>
          <p role="status">
            {request.data?.length ?? 0}{" "}
            {request.data?.length === 1 ? "lugar" : "lugares"}
          </p>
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
              <p>Experimente outra busca ou remova um dos filtros.</p>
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
  return (
    <PageLayout wide>
      <Places />
    </PageLayout>
  );
}

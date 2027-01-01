import { useRouter } from "next/router";
import EventItem from "components/EventItem";
import PageLayout from "components/PageLayout";
import ReportButton from "components/ReportButton";
import useApi from "components/useApi";
import ApiState from "components/ApiState";
import Banner from "components/Banner";
import Button from "components/ui/Button";
import EmptyState from "components/ui/EmptyState";
import FilterToggle from "components/ui/FilterToggle";
import Select from "components/ui/Select";
import {
  formatDay,
  formatShortDay,
  getDayParts,
  getPeriod,
  lastsDays,
  localDate,
} from "components/dates";
import { cityOptions } from "components/placeOptions";
import styles from "components/Agenda.module.css";
const periods = {
  hoje: { label: "Hoje", empty: "para hoje", next: "semana" },
  semana: { label: "Esta semana", empty: "para esta semana", next: "mes" },
  mes: { label: "Este mês", empty: "para este mês", next: "proximo-mes" },
  // Só aparece como saída de um mês vazio.
  "proximo-mes": { label: "Próximo mês", empty: "para o próximo mês" },
};
function groupByDay(events) {
  const groups = new Map();
  for (const event of events) {
    const day = localDate(event.starts_at);
    groups.set(day, [...(groups.get(day) || []), event]);
  }
  return [...groups];
}
// O bloco é lido de uma vez só: "Hoje, sexta-feira, 1 de janeiro".
function DayHeading({ day }) {
  const today = day === localDate();
  const { weekday, date, month } = getDayParts(day);
  return (
    <h2 className={styles.date} data-today={today || undefined}>
      <span className="srOnly">
        {today && "Hoje, "}
        {formatDay(day)}
      </span>
      <span aria-hidden="true">{today ? "hoje" : weekday}</span>
      <strong aria-hidden="true">{date}</strong>
      <span aria-hidden="true">{month}</span>
    </h2>
  );
}
function Agenda() {
  const router = useRouter();
  const name = Object.hasOwn(periods, router.query.periodo)
    ? router.query.periodo
    : "mes";
  const city = typeof router.query.city === "string" ? router.query.city : "";
  const query = new URLSearchParams({
    ...getPeriod(name),
    ...(city && { city }),
  });
  const request = useApi(router.isReady ? "/events?" + query : null);
  const period = periods[name];
  const long = request.data?.filter(lastsDays) || [];
  const days = groupByDay(
    request.data?.filter((event) => !lastsDays(event)) || [],
  );
  function change(changes) {
    const next = { periodo: name, city, ...changes };
    if (!next.city) delete next.city;
    router.push({ pathname: "/agenda", query: next }, undefined, {
      shallow: true,
      scroll: false,
    });
  }
  return (
    <div className="stack">
      <Banner title="Agenda">
        O que está acontecendo no Cariri, dia a dia.
      </Banner>
      <section
        className={styles.filters}
        aria-label="Escolher período e cidade"
      >
        {Object.entries(periods)
          .filter(([key]) => key !== "proximo-mes" || key === name)
          .map(([key, { label }]) => (
            <FilterToggle
              key={key}
              active={key === name}
              onClick={() => change({ periodo: key })}
            >
              {label}
            </FilterToggle>
          ))}
        <Select
          filter
          hideLabel
          label="Cidade"
          value={city}
          onChange={(event) => change({ city: event.target.value })}
          options={cityOptions("Cidade: todas")}
        />
      </section>
      <ApiState request={request} skeleton="list">
        {request.empty ? (
          <EmptyState
            motif="cultura"
            title={
              "Nenhum evento confirmado " +
              period.empty +
              (city ? " em " + city : "") +
              "."
            }
          >
            {period.next && (
              <Button onClick={() => change({ periodo: period.next })}>
                Ver {periods[period.next].label.toLowerCase()}
              </Button>
            )}
            {city && (
              <Button variant="secondary" onClick={() => change({ city: "" })}>
                Ver todas as cidades
              </Button>
            )}
            <ReportButton
              variant="link"
              kind="feedback"
              initialMessage="Sei de um evento: "
            >
              Sabe de algum? Conte pra gente
            </ReportButton>
          </EmptyState>
        ) : (
          <div className={styles.timeline}>
            {long.length > 0 && (
              <section className={styles.day}>
                <h2 className={styles.date}>
                  <span className={styles.several}>Vários dias</span>
                </h2>
                <div className={styles.events}>
                  {long.map((event) => (
                    <EventItem key={event.slug} event={event} />
                  ))}
                </div>
              </section>
            )}
            {days.map(([day, events]) => (
              <section className={styles.day} key={day}>
                <DayHeading day={day} />
                <div className={styles.events}>
                  {events.map((event) => (
                    <EventItem
                      key={event.slug}
                      event={event}
                      // Começou ontem à noite e ainda não acabou.
                      showDate={
                        day < localDate() &&
                        "Desde " + formatShortDay(event.starts_at)
                      }
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </ApiState>
    </div>
  );
}
export default function AgendaPage() {
  return (
    <PageLayout title="Agenda">
      <Agenda />
    </PageLayout>
  );
}

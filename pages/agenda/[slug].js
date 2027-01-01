import Link from "next/link";
import { useRouter } from "next/router";
import PageLayout from "components/PageLayout";
import PlacePhotos, { CoverPhoto } from "components/PlacePhotos";
import ReportButton from "components/ReportButton";
import Verification from "components/Verification";
import useApi from "components/useApi";
import ApiState from "components/ApiState";
import Button from "components/ui/Button";
import Icon from "components/Icon";
import Notice from "components/ui/Notice";
import TextLink from "components/ui/TextLink";
import {
  formatDay,
  formatPeriod,
  lastsDays,
  localDate,
} from "components/dates";
import { getEntrance, prices } from "components/placeOptions";
import detail from "components/PlaceDetails.module.css";
function Details({ event, canEdit }) {
  const [cover, ...photos] = event.photos;
  const map =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(
      [event.address || event.place?.name, event.city]
        .filter(Boolean)
        .join(", "),
    );
  return (
    <article className="stack">
      <header className={detail.heading}>
        <Link href="/agenda" className={detail.back}>
          ← Agenda
        </Link>
        <h1>{event.title}</h1>
        <p className={detail.kind}>
          <span>
            <Icon name="pin" />
            {event.city}
          </span>
          {canEdit && (
            <TextLink href={"/curadoria/eventos/" + event.slug}>
              Editar
            </TextLink>
          )}
        </p>
        {event.is_over && (
          <Notice>
            <strong>Já aconteceu</strong>
          </Notice>
        )}
        {cover && <CoverPhoto photo={cover} />}
      </header>
      <section className={detail.facts} aria-label="Informações para a visita">
        <div className={detail.fact}>
          <h2>
            <Icon name="clock" />
            Quando
          </h2>
          <strong>
            {lastsDays(event)
              ? formatPeriod(event)
              : formatDay(localDate(event.starts_at)) +
                ", " +
                formatPeriod(event)}
          </strong>
          {!event.ends_at && <p>Término não informado</p>}
        </div>
        <div className={detail.fact}>
          <h2>
            <Icon name="price" />
            Entrada
          </h2>
          <span>{prices[event.price_level] ?? getEntrance(event)}</span>
          {event.price_level != null && event.price_note && (
            <p>{event.price_note}</p>
          )}
        </div>
        <div className={detail.directions}>
          <small>
            {event.place && (
              <TextLink href={"/lugares/" + event.place.slug}>
                {event.place.name}
              </TextLink>
            )}
            {event.place && event.address && " · "}
            {event.address}
          </small>
          <Button href={map}>
            Como chegar <span aria-hidden="true">↗</span>
          </Button>
        </div>
      </section>
      {photos.length > 0 && <PlacePhotos photos={photos} />}
      <section className={detail.section}>
        <h2>Sobre</h2>
        <p className={detail.lead}>{event.summary}</p>
        {event.description && <p>{event.description}</p>}
        {event.link_url && (
          <p>
            <TextLink href={event.link_url}>Página oficial do evento</TextLink>
          </p>
        )}
      </section>
      <Verification item={event} />
      {event.published_at && (
        <div>
          <ReportButton kind="wrong_data" eventSlug={event.slug}>
            Algo errado aqui?
          </ReportButton>
        </div>
      )}
    </article>
  );
}
function EventDetails({ user }) {
  const router = useRouter();
  const request = useApi(
    typeof router.query.slug === "string"
      ? "/events/" + encodeURIComponent(router.query.slug)
      : null,
  );
  return (
    <ApiState request={request}>
      {request.data && (
        <Details
          event={request.data}
          canEdit={user.features.includes("update:event")}
        />
      )}
    </ApiState>
  );
}
export default function Evento() {
  return (
    <PageLayout title="Evento" access="account">
      {(user) => <EventDetails user={user} />}
    </PageLayout>
  );
}

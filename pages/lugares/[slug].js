import { useRouter } from "next/router";
import Link from "next/link";
import PageLayout from "components/PageLayout";
import useApi from "components/useApi";
import ApiState from "components/ApiState";
import Button from "components/ui/Button";
import TextLink from "components/ui/TextLink";
import Icon from "components/Icon";
import PlacePhotos, { CoverPhoto } from "components/PlacePhotos";
import OpenStatus from "components/OpenStatus";
import PriceLevel from "components/PriceLevel";
import ReportButton from "components/ReportButton";
import Verification from "components/Verification";
import EventItem from "components/EventItem";
import { formatShortDay, lastsDays } from "components/dates";
import { categories, serviceFormats, weekdays } from "components/placeOptions";
import detail from "components/PlaceDetails.module.css";
function AskForData({ place }) {
  // Um rascunho não pode ser alvo de relato.
  if (!place.published_at) return null;
  return (
    <ReportButton variant="link" kind="wrong_data" placeSlug={place.slug}>
      Você sabe? Conte pra gente
    </ReportButton>
  );
}
function Missing({ place }) {
  return (
    <div>
      Não informado <AskForData place={place} />
    </div>
  );
}
// Sem o 55, o WhatsApp leria o DDD como código de país.
function getWhatsappUrl(phone) {
  const digits = phone.replace(/\D/g, "");
  return "https://wa.me/" + (digits.length <= 11 ? "55" : "") + digits;
}
function Details({ place, canEdit }) {
  const destination =
    place.latitude != null && place.longitude != null
      ? place.latitude + "," + place.longitude
      : [place.name, place.address, place.city].filter(Boolean).join(", ");
  const map =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(destination);
  const contact = [
    ["Telefone", place.phone && "tel:" + place.phone],
    ["WhatsApp", place.whatsapp && getWhatsappUrl(place.whatsapp)],
    [
      "Instagram",
      place.instagram &&
        (place.instagram.startsWith("https://")
          ? place.instagram
          : "https://www.instagram.com/" + place.instagram.replace(/^@/, "")),
    ],
    ["Site", place.website],
  ].filter(([, url]) => url);
  const [cover, ...photos] = place.photos || [];
  return (
    <article className="stack">
      <header className={detail.heading}>
        <Link href="/" className={detail.back}>
          ← Lugares
        </Link>
        <h1>{place.name}</h1>
        <p className={detail.kind}>
          <span>
            <Icon name={place.category} />
            {categories[place.category]}
          </span>
          <span>
            <Icon name="pin" />
            {place.city}
          </span>
          {canEdit && (
            <TextLink href={"/curadoria/lugares/" + place.slug}>
              Editar
            </TextLink>
          )}
        </p>
        {cover && <CoverPhoto photo={cover} />}
      </header>
      <section className={detail.facts} aria-label="Informações para a visita">
        <div className={detail.fact}>
          <h2>
            <Icon name="clock" />
            Agora
          </h2>
          <OpenStatus
            status={place.open_status}
            closedNote={place.closed_note}
          />
          {place.missing_fields.includes("opening_hours") && (
            <AskForData place={place} />
          )}
        </div>
        <div className={detail.fact}>
          <h2>
            <Icon name="price" />
            Preço por pessoa
          </h2>
          <PriceLevel level={place.price_level} />
          {place.price_note && <p>{place.price_note}</p>}
          {place.missing_fields.includes("price") && (
            <AskForData place={place} />
          )}
        </div>
        <div className={detail.directions}>
          {place.address && <small>{place.address}</small>}
          <Button href={map}>
            Como chegar <span aria-hidden="true">↗</span>
          </Button>
        </div>
      </section>
      {photos.length > 0 && <PlacePhotos photos={photos} />}
      {(place.summary || place.description) && (
        <section className={detail.section}>
          <h2>Sobre</h2>
          <p className={detail.lead}>{place.summary}</p>
          {place.description && <p>{place.description}</p>}
        </section>
      )}
      <section className="panel">
        <h2>Antes de ir</h2>
        <dl className={detail.dataRows}>
          {place.rules && (
            <div>
              <dt>Regras</dt>
              <dd>{place.rules}</dd>
            </div>
          )}
          <div>
            <dt>Acessibilidade</dt>
            <dd>{place.accessibility || <Missing place={place} />}</dd>
          </div>
          {place.safety && (
            <div>
              <dt>Segurança</dt>
              <dd>{place.safety}</dd>
            </div>
          )}
          {place.service_format && (
            <div>
              <dt>Atendimento</dt>
              <dd>{serviceFormats[place.service_format]}</dd>
            </div>
          )}
          {place.menu_url && (
            <div>
              <dt>Cardápio</dt>
              <dd>
                <TextLink href={place.menu_url}>Ver cardápio</TextLink>
              </dd>
            </div>
          )}
        </dl>
      </section>
      {(place.opening_hours?.length > 0 || place.opening_note) && (
        <section className="panel">
          <h2>Horários da semana</h2>
          {place.opening_hours?.length > 0 && (
            <dl className={[detail.dataRows, detail.hours].join(" ")}>
              {weekdays.map((day, index) => (
                <div key={day}>
                  <dt>{day}</dt>
                  <dd>
                    {place.opening_hours
                      .filter((period) => period.weekday === index)
                      .map((period) =>
                        period.opens === period.closes
                          ? "24 horas"
                          : period.opens + "–" + period.closes,
                      )
                      .join(" · ") || "Fechado"}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {place.opening_note && <p>{place.opening_note}</p>}
          <small>Em feriados, confirme antes.</small>
        </section>
      )}
      <section className={detail.section}>
        <h2>Contato</h2>
        {contact.length ? (
          <ul className={detail.contacts}>
            {contact.map(([label, url]) => (
              <li key={label}>
                <TextLink href={url}>{label}</TextLink>
                <span aria-hidden="true">↗</span>
              </li>
            ))}
          </ul>
        ) : (
          <Missing place={place} />
        )}
      </section>
      {place.upcoming_events.length > 0 && (
        <section className={detail.section}>
          <h2>Próximos eventos aqui</h2>
          {place.upcoming_events.map((event) => (
            <EventItem
              key={event.slug}
              event={event}
              showDate={!lastsDays(event) && formatShortDay(event.starts_at)}
            />
          ))}
        </section>
      )}
      <Verification item={place} />
      {place.published_at && (
        <div>
          <ReportButton kind="wrong_data" placeSlug={place.slug}>
            Algo errado aqui?
          </ReportButton>
        </div>
      )}
    </article>
  );
}
function Place({ user }) {
  const router = useRouter();
  const request = useApi(
    typeof router.query.slug === "string"
      ? "/places/" + encodeURIComponent(router.query.slug)
      : null,
  );
  return (
    <ApiState request={request}>
      {request.data && (
        <Details
          place={request.data}
          canEdit={user.features.includes("update:place")}
        />
      )}
    </ApiState>
  );
}
export default function Lugar() {
  return (
    <PageLayout title="Lugar" access="account">
      {(user) => <Place user={user} />}
    </PageLayout>
  );
}

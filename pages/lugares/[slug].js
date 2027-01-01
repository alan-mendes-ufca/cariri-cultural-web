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
import ShareButton from "components/ShareButton";
import { getPlaceProps } from "components/serverData";
import { getHost } from "components/source";
import Verification from "components/Verification";
import EventItem from "components/EventItem";
import { formatShortDay, lastsDays, localDate } from "components/dates";
import {
  categories,
  getPreviewImage,
  serviceFormats,
  weekdays,
} from "components/placeOptions";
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
// "5588981733502" vira "(88) 98173-3502". Outro formato fica como está.
function formatPhone(phone) {
  const parts = (phone || "")
    .replace(/\D/g, "")
    .match(/^(?:55)?(\d{2})(\d{4,5})(\d{4})$/);
  return parts ? `(${parts[1]}) ${parts[2]}-${parts[3]}` : phone;
}
function getInstagramName(instagram) {
  const name = (instagram || "")
    .replace(/^https:\/\/(www\.)?instagram\.com\//, "")
    .replace(/^@/, "")
    .split(/[/?]/)[0];
  return "@" + name;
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
    ["Telefone", place.phone && "tel:" + place.phone, place.phone],
    [
      "WhatsApp",
      place.whatsapp && getWhatsappUrl(place.whatsapp),
      formatPhone(place.whatsapp),
    ],
    [
      "Instagram",
      place.instagram &&
        (place.instagram.startsWith("https://")
          ? place.instagram
          : "https://www.instagram.com/" + place.instagram.replace(/^@/, "")),
      getInstagramName(place.instagram),
    ],
    ["Site", place.website, place.website && getHost(place.website)],
  ].filter(([, url]) => url);
  const [cover, ...photos] = place.photos || [];
  const today = new Date(localDate()).getUTCDay();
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
          <span className={detail.inlineAction}>
            <Button href={map}>
              Como chegar <span aria-hidden="true">↗</span>
            </Button>
          </span>
        </div>
      </section>
      {(place.summary || place.description) && (
        <section className={detail.section}>
          <h2>Sobre</h2>
          <p className={detail.lead}>{place.summary}</p>
          {place.description && <p>{place.description}</p>}
        </section>
      )}
      {photos.length > 0 && <PlacePhotos photos={photos} />}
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
                <div key={day} data-today={index === today || undefined}>
                  <dt>
                    {index === today && "Hoje · "}
                    {day}
                  </dt>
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
            {contact.map(([label, url, text]) => (
              <li key={label}>
                <span>{label}</span>
                <TextLink href={url}>{text}</TextLink>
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
        <div className="row">
          <ShareButton title={place.name} />
          <ReportButton kind="wrong_data" placeSlug={place.slug}>
            Algo errado aqui?
          </ReportButton>
        </div>
      )}
      <div className={detail.stickyAction}>
        <OpenStatus status={place.open_status} />
        <Button href={map}>
          Como chegar <span aria-hidden="true">↗</span>
        </Button>
      </div>
    </article>
  );
}
export const getServerSideProps = getPlaceProps;
export default function Lugar({ initial, origin }) {
  const router = useRouter();
  const request = useApi(
    typeof router.query.slug === "string"
      ? "/places/" + encodeURIComponent(router.query.slug)
      : null,
    { initial },
  );
  const place = request.data;
  return (
    <PageLayout
      title={place?.name || "Lugar"}
      description={place?.summary}
      image={getPreviewImage(place?.photos?.[0], origin)}
    >
      {(user) => (
        <ApiState request={request}>
          {place && (
            <Details
              place={place}
              canEdit={user?.features.includes("update:place")}
            />
          )}
        </ApiState>
      )}
    </PageLayout>
  );
}

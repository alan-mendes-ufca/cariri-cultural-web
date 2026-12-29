import { useRouter } from "next/router";
import Image from "next/image";
import PageLayout from "components/PageLayout";
import useApi from "components/useApi";
import ApiState from "components/ApiState";
import Button from "components/ui/Button";
import TextLink from "components/ui/TextLink";
import OpenStatus from "components/OpenStatus";
import PriceLevel from "components/PriceLevel";
import { categories } from "components/placeOptions";
import styles from "components/PlaceCard.module.css";
const weekdays = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];
const formats = {
  mesa: "À mesa",
  self_service: "Self-service",
  rodizio: "Rodízio",
  balcao: "Balcão",
};
function Missing() {
  return <span>Não informado</span>;
}
function Details({ place }) {
  const destination =
    place.latitude != null && place.longitude != null
      ? place.latitude + "," + place.longitude
      : [place.name, place.address, place.city].filter(Boolean).join(", ");
  const map =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(destination);
  const contact = [
    ["Telefone", place.phone && "tel:" + place.phone],
    [
      "WhatsApp",
      place.whatsapp && "https://wa.me/" + place.whatsapp.replace(/\D/g, ""),
    ],
    [
      "Instagram",
      place.instagram &&
        (place.instagram.startsWith("https://")
          ? place.instagram
          : "https://www.instagram.com/" + place.instagram.replace(/^@/, "")),
    ],
    ["Site", place.website],
  ].filter(([, url]) => url);
  return (
    <article className="stack">
      <header>
        <h1>{place.name}</h1>
        <p className="muted">
          {categories[place.category]} · {place.city}
        </p>
      </header>
      <section className="panel stack">
        <h2>Agora</h2>
        <OpenStatus status={place.open_status} closedNote={place.closed_note} />
        <h2>Preço</h2>
        <PriceLevel level={place.price_level} />
        {place.price_note && <p>{place.price_note}</p>}
        <Button href={map}>Como chegar</Button>
        {place.address && <small>{place.address}</small>}
      </section>
      {place.photos?.map((photo) => (
        <figure key={photo.path} className={styles.figure}>
          <Image
            src={photo.path}
            alt={photo.alt || ""}
            width={900}
            height={600}
          />
          <figcaption>
            <small>
              {photo.credit} · {photo.license}
              {photo.source_url && (
                <>
                  {" "}
                  · <TextLink href={photo.source_url}>Fonte</TextLink>
                </>
              )}
            </small>
          </figcaption>
        </figure>
      ))}
      {(place.summary || place.description) && (
        <section>
          <h2>Sobre</h2>
          <p>{place.summary}</p>
          {place.description && <p>{place.description}</p>}
        </section>
      )}
      <section className="panel">
        <h2>Antes de ir</h2>
        {place.rules && (
          <p>
            <strong>Regras</strong> · {place.rules}
          </p>
        )}
        <p>
          <strong>Acessibilidade</strong> · {place.accessibility || <Missing />}
        </p>
        {place.safety && (
          <p>
            <strong>Segurança</strong> · {place.safety}
          </p>
        )}
        {place.service_format && (
          <p>
            <strong>Atendimento</strong> · {formats[place.service_format]}
          </p>
        )}
        {place.menu_url && <TextLink href={place.menu_url}>Cardápio</TextLink>}
      </section>
      {(place.opening_hours?.length > 0 || place.opening_note) && (
        <section>
          <h2>Horários da semana</h2>
          {place.opening_hours?.length > 0 && (
            <dl>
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
      <section>
        <h2>Contato</h2>
        {contact.length ? (
          <ul>
            {contact.map(([label, url]) => (
              <li key={label}>
                <TextLink href={url}>{label}</TextLink>
              </li>
            ))}
          </ul>
        ) : (
          <Missing />
        )}
      </section>
      <section>
        <h2>Verificação</h2>
        {place.verified_at && (
          <p>
            Verificado em{" "}
            {new Date(place.verified_at).toLocaleDateString("pt-BR", {
              timeZone: "UTC",
            })}{" "}
            · {place.source}
          </p>
        )}
        {place.is_outdated && (
          <p>
            <strong>Pode ter mudado</strong>
          </p>
        )}
      </section>
    </article>
  );
}
function Place() {
  const router = useRouter();
  const request = useApi(
    typeof router.query.slug === "string"
      ? "/places/" + encodeURIComponent(router.query.slug)
      : null,
  );
  return (
    <ApiState request={request}>
      {request.data && <Details place={request.data} />}
    </ApiState>
  );
}
export default function Lugar() {
  return (
    <PageLayout title="Lugar" access="account">
      <Place />
    </PageLayout>
  );
}

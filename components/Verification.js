import Icon from "./Icon";
import { parseSources } from "./source";
import TextLink from "./ui/TextLink";
import detail from "./PlaceDetails.module.css";
export default function Verification({ item }) {
  const sources = parseSources(item.source);
  return (
    <section className={[detail.section, detail.verification].join(" ")}>
      <h2>
        <Icon name="check" />
        {item.verified_at
          ? "Verificado em " +
            new Date(item.verified_at).toLocaleDateString("pt-BR", {
              timeZone: "UTC",
            })
          : "Ainda não verificado"}
      </h2>
      {item.is_outdated && (
        <p className={detail.outdated}>
          <strong>Pode ter mudado</strong>
        </p>
      )}
      {sources.length > 0 && (
        <>
          <p>{sources.length === 1 ? "Fonte" : "Fontes"}</p>
          <ul>
            {sources.map(({ label, url }, index) => (
              <li key={index}>
                {url ? <TextLink href={url}>{label}</TextLink> : label}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

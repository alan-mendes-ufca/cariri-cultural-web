import Icon from "./Icon";
import detail from "./PlaceDetails.module.css";
export default function Verification({ item }) {
  return (
    <section className={detail.verification}>
      <h2>
        <Icon name="check" />
        Verificação
      </h2>
      {item.verified_at ? (
        <p>
          Verificado em{" "}
          {new Date(item.verified_at).toLocaleDateString("pt-BR", {
            timeZone: "UTC",
          })}
          {item.source && " · " + item.source}
        </p>
      ) : (
        <p>Ainda não verificado</p>
      )}
      {item.is_outdated && (
        <p className={detail.outdated}>
          <strong>Pode ter mudado</strong>
        </p>
      )}
    </section>
  );
}

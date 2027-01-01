import CatalogFormActions from "./CatalogFormActions";
import PhotosField from "./PhotosField";
import VerificationFields from "./VerificationFields";
import Select from "./ui/Select";
import TextArea from "./ui/TextArea";
import TextField from "./ui/TextField";
import { cityOptions, priceOptions } from "./placeOptions";
import { fromInputValue, toInputValue } from "./dates";
import useCatalogForm from "./useCatalogForm";
import styles from "./Curation.module.css";
const textFields = [
  "title",
  "city",
  "summary",
  "address",
  "price_note",
  "description",
  "link_url",
  "source",
  "verified_at",
];
function getInitialValues(event) {
  return {
    ...Object.fromEntries(
      textFields.map((name) => [name, event?.[name] ?? ""]),
    ),
    starts_at: toInputValue(event?.starts_at),
    ends_at: toInputValue(event?.ends_at),
    place_slug: event?.place?.slug ?? "",
    price_level: event?.price_level == null ? "" : String(event.price_level),
    photos: event?.photos ?? [],
  };
}
function toPayload({ city, ...values }) {
  return {
    ...values,
    // Com um lugar escolhido, a cidade é a dele.
    ...(!values.place_slug && { city }),
    place_slug: values.place_slug || null,
    starts_at: fromInputValue(values.starts_at),
    ends_at: fromInputValue(values.ends_at),
    price_level: values.price_level === "" ? null : Number(values.price_level),
  };
}
export default function EventForm({ event, places }) {
  const form = useCatalogForm({
    collection: "/events",
    editPath: "/curadoria/eventos/",
    item: event,
    initialValues: getInitialValues(event),
    toPayload,
  });
  const { field, values, set } = form;
  // O lugar já escolhido pode ter voltado a ser rascunho.
  const options = places.some(({ slug }) => slug === event?.place?.slug)
    ? places
    : [...(event?.place ? [event.place] : []), ...places];
  return (
    <form
      onSubmit={(submitEvent) => {
        submitEvent.preventDefault();
        form.save();
      }}
    >
      <p className="formNote">
        Os campos com * são o mínimo para publicar, com um lugar do catálogo ou
        um endereço.
      </p>
      <section className="panel stack">
        <h2>O básico</h2>
        <TextField
          label="Título *"
          required
          maxLength={120}
          {...field("title")}
        />
        <TextField
          label="Resumo *"
          maxLength={200}
          hint="Uma frase: o que é e por que ir"
          {...field("summary")}
        />
        <div className={styles.columns}>
          <TextField
            label="Começa em *"
            type="datetime-local"
            required
            {...field("starts_at")}
          />
          <TextField
            label="Termina em"
            type="datetime-local"
            hint="Deixe vazio se a fonte não informa"
            {...field("ends_at")}
          />
        </div>
      </section>
      <section className="panel stack">
        <h2>Onde</h2>
        <Select
          label="Lugar do catálogo"
          options={[
            { value: "", label: "Outro endereço" },
            ...options.map(({ slug, name }) => ({ value: slug, label: name })),
          ]}
          {...field("place_slug")}
        />
        {!values.place_slug && (
          <>
            <Select
              label="Cidade *"
              required
              options={cityOptions("Escolha")}
              {...field("city")}
            />
            <TextField
              label="Endereço *"
              maxLength={300}
              {...field("address")}
            />
          </>
        )}
      </section>
      <section className="panel stack">
        <h2>Entrada e detalhes</h2>
        <div className={styles.columns}>
          <Select
            label="Preço por pessoa"
            options={priceOptions("Não informado")}
            {...field("price_level")}
          />
          <TextField
            label="Observação de preço"
            maxLength={300}
            {...field("price_note")}
          />
        </div>
        <TextArea
          label="Descrição"
          maxLength={5000}
          {...field("description")}
        />
        <TextField
          label="Link oficial"
          type="url"
          hint="Página do evento ou da venda de ingressos"
          {...field("link_url")}
        />
      </section>
      <section className="panel stack">
        <PhotosField
          value={values.photos}
          onChange={(photos) => set("photos", photos)}
        />
      </section>
      <section className="panel stack">
        <h2>Verificação</h2>
        <VerificationFields form={form} />
      </section>
      <CatalogFormActions form={form} isNew={!event} />
    </form>
  );
}

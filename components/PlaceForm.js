import CatalogFormActions from "./CatalogFormActions";
import OpeningHoursField from "./OpeningHoursField";
import PhotosField from "./PhotosField";
import VerificationFields from "./VerificationFields";
import Select from "./ui/Select";
import TextArea from "./ui/TextArea";
import TextField from "./ui/TextField";
import {
  categories,
  priceOptions,
  serviceFormats,
  toOptions,
  cityOptions,
} from "./placeOptions";
import useCatalogForm from "./useCatalogForm";
import styles from "./Curation.module.css";
const textFields = [
  "name",
  "category",
  "city",
  "summary",
  "address",
  "closed_note",
  "price_note",
  "description",
  "rules",
  "accessibility",
  "safety",
  "service_format",
  "menu_url",
  "opening_note",
  "phone",
  "whatsapp",
  "instagram",
  "website",
  "source",
  "verified_at",
];
function getInitialValues(place) {
  return {
    ...Object.fromEntries(
      textFields.map((name) => [name, place?.[name] ?? ""]),
    ),
    price_level: place?.price_level == null ? "" : String(place.price_level),
    coordinates:
      place?.latitude == null ? "" : place.latitude + ", " + place.longitude,
    keywords: place?.keywords.join(", ") ?? "",
    opening_hours: place?.opening_hours ?? [],
    photos: place?.photos ?? [],
  };
}
function toPayload({ coordinates, ...values }) {
  return {
    ...values,
    ...parseCoordinates(coordinates),
    service_format: values.service_format || null,
    price_level: values.price_level === "" ? null : Number(values.price_level),
    keywords: values.keywords
      .split(",")
      .map((word) => word.trim())
      .filter(Boolean),
  };
}
function parseCoordinates(text) {
  if (!text.trim()) return { latitude: null, longitude: null };
  const match = text.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (!match)
    throw {
      message: "As coordenadas não estão no formato certo.",
      action: "Copie do mapa, como em -7.2342, -39.4097, ou deixe vazio.",
    };
  return { latitude: Number(match[1]), longitude: Number(match[2]) };
}
export default function PlaceForm({ place }) {
  const form = useCatalogForm({
    collection: "/places",
    editPath: "/curadoria/lugares/",
    item: place,
    initialValues: getInitialValues(place),
    toPayload,
  });
  const { field, values, set } = form;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        form.save();
      }}
    >
      <p className="formNote">
        Os campos com * são o mínimo para publicar. O que ficar vazio aparece
        como não informado.
      </p>
      <section className="panel stack">
        <h2>O básico</h2>
        <TextField label="Nome *" required maxLength={120} {...field("name")} />
        <div className={styles.columns}>
          <Select
            label="Tipo *"
            required
            options={toOptions(categories, "Escolha")}
            {...field("category")}
          />
          <Select
            label="Cidade *"
            required
            options={cityOptions("Escolha")}
            {...field("city")}
          />
        </div>
        <TextField
          label="Resumo *"
          maxLength={200}
          hint="Uma frase: o que é e por que ir"
          {...field("summary")}
        />
        <TextField
          label="Aviso de fechamento"
          maxLength={300}
          hint="Só se estiver fechado por tempo indeterminado. Vale mais do que o horário"
          {...field("closed_note")}
        />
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
        <TextField
          label="Endereço *"
          maxLength={300}
          hint="Rua, número e bairro, ou ponto de referência"
          {...field("address")}
        />
        <TextField
          label="Coordenadas"
          placeholder="-7.2342, -39.4097"
          {...field("coordinates")}
        />
      </section>
      <section className="panel stack">
        <PhotosField
          value={values.photos}
          onChange={(photos) => set("photos", photos)}
        />
      </section>
      <section className="panel stack">
        <h2>Sobre</h2>
        <TextArea
          label="Descrição"
          maxLength={5000}
          {...field("description")}
        />
        <TextField
          label="Palavras-chave"
          hint="Separadas por vírgula. Ajudam na busca"
          {...field("keywords")}
        />
      </section>
      <section className="panel stack">
        <h2>Antes de ir</h2>
        <TextArea label="Regras" maxLength={5000} {...field("rules")} />
        <TextArea
          label="Acessibilidade"
          maxLength={5000}
          hint="O recurso que existe, como rampa na entrada, e não só sim"
          {...field("accessibility")}
        />
        <TextArea
          label="Segurança"
          maxLength={5000}
          hint="Só de sinalização oficial, laudo ou do responsável"
          {...field("safety")}
        />
        {values.category === "comida" && (
          <>
            <Select
              label="Atendimento"
              options={toOptions(serviceFormats, "Não informado")}
              {...field("service_format")}
            />
            <TextField
              label="Link do cardápio"
              type="url"
              {...field("menu_url")}
            />
          </>
        )}
      </section>
      <section className="panel stack">
        <OpeningHoursField
          value={values.opening_hours}
          onChange={(hours) => set("opening_hours", hours)}
        />
        <TextField
          label="Observação de horário"
          maxLength={300}
          {...field("opening_note")}
        />
      </section>
      <section className="panel stack">
        <h2>Contato</h2>
        <div className={styles.columns}>
          <TextField label="Telefone" type="tel" {...field("phone")} />
          <TextField label="WhatsApp" type="tel" {...field("whatsapp")} />
        </div>
        <TextField
          label="Instagram"
          placeholder="@perfil"
          {...field("instagram")}
        />
        <TextField label="Site" type="url" {...field("website")} />
      </section>
      <section className="panel stack">
        <h2>Verificação</h2>
        <VerificationFields form={form} />
      </section>
      <CatalogFormActions form={form} isNew={!place} />
    </form>
  );
}

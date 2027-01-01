import Button from "./ui/Button";
import Select from "./ui/Select";
import TextField from "./ui/TextField";
import { focusOptions } from "./placeOptions";
import styles from "./Curation.module.css";
const empty = {
  path: "",
  alt: "",
  credit: "",
  license: "",
  source_url: "",
  focus: "",
};
export default function PhotosField({ value, onChange }) {
  function change(index, name, text) {
    onChange(
      value.map((photo, position) =>
        position === index ? { ...photo, [name]: text } : photo,
      ),
    );
  }
  function makeCover(index) {
    onChange([value[index], ...value.filter((_, i) => i !== index)]);
  }
  return (
    <fieldset className={styles.fieldset}>
      <legend>Fotos</legend>
      <p className="formNote">
        O arquivo entra em public/photos/ pelo repositório. A primeira foto é a
        capa.
      </p>
      {value.map((photo, index) => (
        <div className={styles.item} key={index}>
          <TextField
            label="Caminho da foto"
            required
            placeholder="/photos/nome-do-lugar-01.webp"
            value={photo.path}
            onChange={(e) => change(index, "path", e.target.value)}
          />
          <TextField
            label="Descrição da cena"
            required
            maxLength={200}
            hint="Para quem usa leitor de tela. Ex.: Fachada azul com duas portas"
            value={photo.alt || ""}
            onChange={(e) => change(index, "alt", e.target.value)}
          />
          <div className={styles.columns}>
            <TextField
              label="Autor"
              value={photo.credit || ""}
              onChange={(e) => change(index, "credit", e.target.value)}
            />
            <TextField
              label="Licença"
              value={photo.license || ""}
              onChange={(e) => change(index, "license", e.target.value)}
            />
          </div>
          <TextField
            label="Link da fonte"
            type="url"
            value={photo.source_url || ""}
            onChange={(e) => change(index, "source_url", e.target.value)}
          />
          <Select
            label="O que não pode ser cortado"
            value={photo.focus || ""}
            onChange={(e) => change(index, "focus", e.target.value)}
            options={focusOptions}
          />
          <div className="row">
            {index === 0 ? (
              <small>Capa</small>
            ) : (
              <Button variant="secondary" onClick={() => makeCover(index)}>
                Tornar capa
              </Button>
            )}
            <Button
              variant="link"
              onClick={() => onChange(value.filter((_, i) => i !== index))}
            >
              Remover foto {index + 1}
            </Button>
          </div>
        </div>
      ))}
      <div>
        <Button
          variant="secondary"
          onClick={() => onChange([...value, { ...empty }])}
        >
          Adicionar foto
        </Button>
      </div>
    </fieldset>
  );
}

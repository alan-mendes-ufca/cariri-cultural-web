import Button from "./ui/Button";
import TextField from "./ui/TextField";
import { localDate } from "./dates";
import styles from "./Curation.module.css";
export default function VerificationFields({ form }) {
  return (
    <>
      <TextField
        label="Fonte *"
        maxLength={1000}
        hint="Como foi verificado. Ex.: Telefone, com a recepção"
        {...form.field("source")}
      />
      <div className={styles.withButton}>
        <TextField
          label="Data de verificação *"
          type="date"
          max={localDate()}
          {...form.field("verified_at")}
        />
        <Button
          variant="secondary"
          onClick={() => form.set("verified_at", localDate())}
        >
          Verifiquei hoje
        </Button>
      </div>
    </>
  );
}

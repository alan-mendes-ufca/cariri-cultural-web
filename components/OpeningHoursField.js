import Button from "./ui/Button";
import TextField from "./ui/TextField";
import { weekdays } from "./placeOptions";
import styles from "./Curation.module.css";
const order = [1, 2, 3, 4, 5, 6, 0];
const workdays = [1, 2, 3, 4, 5];
// `value` é a lista da API: um item por turno.
export default function OpeningHoursField({ value, onChange }) {
  function getPeriods(weekday) {
    return value.filter((period) => period.weekday === weekday);
  }
  function setPeriods(days, periods) {
    onChange([
      ...value.filter((period) => !days.includes(period.weekday)),
      ...days.flatMap((weekday) =>
        periods.map((period) => ({ ...period, weekday })),
      ),
    ]);
  }
  return (
    <fieldset className={styles.fieldset}>
      <legend>Horários da semana</legend>
      <p className="formNote">
        Dia sem horário aparece como fechado. Se nenhum dia tiver, a página diz
        que o horário não foi informado. Para 24 horas, use 00:00 às 00:00.
      </p>
      {order.map((weekday) => {
        const day = weekdays[weekday];
        const periods = getPeriods(weekday);
        return (
          <div
            className={styles.day}
            key={weekday}
            role="group"
            aria-label={day}
          >
            <strong>{day}</strong>
            {periods.map((period, index) => (
              <div className={styles.period} key={index}>
                {["opens", "closes"].map((name) => (
                  <TextField
                    key={name}
                    label={name === "opens" ? "Abre" : "Fecha"}
                    type="time"
                    required
                    value={period[name]}
                    onChange={(event) =>
                      setPeriods(
                        [weekday],
                        periods.map((item, position) =>
                          position === index
                            ? { ...item, [name]: event.target.value }
                            : item,
                        ),
                      )
                    }
                  />
                ))}
                <Button
                  variant="link"
                  onClick={() =>
                    setPeriods(
                      [weekday],
                      periods.filter((_, position) => position !== index),
                    )
                  }
                >
                  Remover
                </Button>
              </div>
            ))}
            <div className="row">
              {periods.length < 2 && (
                <Button
                  variant="secondary"
                  onClick={() =>
                    setPeriods(
                      [weekday],
                      [...periods, { weekday, opens: "", closes: "" }],
                    )
                  }
                >
                  {periods.length ? "Segundo turno" : "Adicionar horário"}
                </Button>
              )}
              {weekday === 1 && periods.length > 0 && (
                <Button
                  variant="secondary"
                  onClick={() => setPeriods(workdays, periods)}
                >
                  Copiar para os dias úteis
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </fieldset>
  );
}

// Toda data da interface usa o fuso do Cariri, e não o do aparelho.
const timeZone = "America/Fortaleza";
const DAY = 24 * 60 * 60 * 1000;
// "2026-12-28"
export function localDate(value = new Date()) {
  return new Date(value).toLocaleDateString("en-CA", { timeZone });
}
export function addDays(date, days) {
  return new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10);
}
function endOfMonth(date) {
  const [year, month] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
}
// A semana termina no domingo.
export function getPeriod(name, today = localDate()) {
  const weekday = new Date(today).getUTCDay();
  if (name === "hoje") return { from: today, to: today };
  if (name === "semana")
    return { from: today, to: addDays(today, (7 - weekday) % 7) };
  if (name === "mes") return { from: today, to: endOfMonth(today) };
  const from = addDays(endOfMonth(today), 1);
  return { from, to: endOfMonth(from) };
}
export function formatDay(date) {
  const text = new Date(date).toLocaleDateString("pt-BR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return text[0].toUpperCase() + text.slice(1);
}
// As partes do bloco de data: { weekday: "sex", date: "1", month: "jan" }.
export function getDayParts(date) {
  const [weekday, month] = [{ weekday: "short" }, { month: "short" }].map(
    (options) =>
      new Date(date)
        .toLocaleDateString("pt-BR", { timeZone: "UTC", ...options })
        .replace(".", ""),
  );
  return { weekday, date: String(new Date(date).getUTCDate()), month };
}
export function formatShortDay(value) {
  return new Date(value).toLocaleDateString("pt-BR", {
    timeZone,
    day: "2-digit",
    month: "2-digit",
  });
}
export function formatTime(value) {
  return new Date(value)
    .toLocaleTimeString("pt-BR", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
    })
    .replace(/^0/, "")
    .replace(":00", "h")
    .replace(":", "h");
}
// "hoje", "amanhã" ou o dia da semana, para datas de até uma semana à frente.
export function formatRelativeDay(value, now = Date.now()) {
  const day = localDate(value);
  const today = localDate(now);
  if (day === today) return "hoje";
  if (day === addDays(today, 1)) return "amanhã";
  return new Date(value).toLocaleDateString("pt-BR", {
    timeZone,
    weekday: "long",
  });
}
// Uma festa que atravessa a madrugada ainda é de uma noite só.
export function lastsDays(event) {
  return Boolean(
    event.ends_at &&
    Date.parse(event.ends_at) - Date.parse(event.starts_at) >= DAY,
  );
}
export function formatPeriod(event) {
  const start = formatTime(event.starts_at);
  if (!event.ends_at) return start;
  if (lastsDays(event))
    return (
      "De " +
      formatShortDay(event.starts_at) +
      " até " +
      formatShortDay(event.ends_at)
    );
  return start + " às " + formatTime(event.ends_at);
}
// Para <input type="datetime-local">, que não tem fuso.
export function toInputValue(value) {
  if (!value) return "";
  return new Date(Date.parse(value) - 3 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 16);
}
export function fromInputValue(value) {
  return value ? value + ":00-03:00" : null;
}

import place from "models/place.js";

const weekdays = [1, 2, 3, 4, 5, 6];
const lunchAndDinner = [
  { weekday: 0, opens: "11:00", closes: "15:00" },
  ...weekdays.map((weekday) => ({ weekday, opens: "11:00", closes: "15:00" })),
  ...weekdays.map((weekday) => ({ weekday, opens: "18:00", closes: "22:00" })),
];
const fridayNight = [{ weekday: 5, opens: "18:00", closes: "02:00" }];
const allDay = [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
  weekday,
  opens: "00:00",
  closes: "00:00",
}));

describe("models/place.js", () => {
  describe(".getOpenStatus()", () => {
    test.each([
      [
        "segunda, 12h, no almoço",
        "2027-01-25T12:00:00-03:00",
        lunchAndDinner,
        "open",
        "2027-01-25T15:00:00-03:00",
      ],
      [
        "segunda, 15h em ponto",
        "2027-01-25T15:00:00-03:00",
        lunchAndDinner,
        "closed",
        "2027-01-25T18:00:00-03:00",
      ],
      [
        "domingo, 19h",
        "2027-01-24T19:00:00-03:00",
        lunchAndDinner,
        "closed",
        "2027-01-25T11:00:00-03:00",
      ],
      [
        "domingo, 23h, quando já é segunda em UTC",
        "2027-01-25T02:00:00Z",
        lunchAndDinner,
        "closed",
        "2027-01-25T11:00:00-03:00",
      ],
      [
        "sábado, 1h30, no turno que começou na sexta",
        "2027-01-30T01:30:00-03:00",
        fridayNight,
        "open",
        "2027-01-30T02:00:00-03:00",
      ],
      [
        "sábado, 2h em ponto",
        "2027-01-30T02:00:00-03:00",
        fridayNight,
        "closed",
        "2027-02-05T18:00:00-03:00",
      ],
    ])("%s", (_, now, openingHours, status, changesAt) => {
      expect(
        place.getOpenStatus({ opening_hours: openingHours }, new Date(now)),
      ).toEqual({ status, changes_at: new Date(changesAt) });
    });

    test("aberto 24 horas", () => {
      const now = new Date("2027-01-27T13:00:00-03:00");
      const openStatus = place.getOpenStatus({ opening_hours: allDay }, now);

      expect(openStatus.status).toBe("open");
      expect(openStatus.changes_at - now).toBeGreaterThan(24 * 60 * 60 * 1000);
    });

    test("só um dia por semana, depois de fechar", () => {
      const openStatus = place.getOpenStatus(
        { opening_hours: [{ weekday: 0, opens: "11:00", closes: "15:00" }] },
        new Date("2027-01-24T16:00:00-03:00"),
      );

      expect(openStatus).toEqual({
        status: "closed",
        changes_at: new Date("2027-01-31T11:00:00-03:00"),
      });
    });

    test.each([[null], [[]]])("sem horário informado: %j", (openingHours) => {
      expect(
        place.getOpenStatus({ opening_hours: openingHours }, new Date()),
      ).toEqual({ status: "unknown", changes_at: null });
    });

    test("com `closed_note`, seja qual for o horário", () => {
      expect(
        place.getOpenStatus(
          { closed_note: "Em reforma", opening_hours: allDay },
          new Date(),
        ),
      ).toEqual({ status: "closed", changes_at: null });
    });
  });

  describe(".getMissingFields()", () => {
    test("com tudo vazio", () => {
      expect(place.getMissingFields({ photos: [] })).toEqual([
        "opening_hours",
        "price",
        "contact",
        "accessibility",
        "photos",
      ]);
    });

    test("com tudo preenchido, inclusive preço gratuito", () => {
      expect(
        place.getMissingFields({
          opening_hours: allDay,
          price_level: 0,
          instagram: "@lugar",
          accessibility: "Rampa na entrada",
          photos: [{ path: "/photos/a.jpg" }],
        }),
      ).toEqual([]);
    });

    test("com `closed_note`, que dispensa o horário", () => {
      expect(
        place.getMissingFields({ closed_note: "Em reforma", photos: [] }),
      ).not.toContain("opening_hours");
    });
  });

  test(".getMissingRequiredFields()", () => {
    expect(
      place.getMissingRequiredFields({ summary: "Um museu", source: "Visita" }),
    ).toEqual(["address", "verified_at"]);
  });

  describe(".isOutdated()", () => {
    const now = new Date("2027-07-01T12:00:00-03:00");

    test.each([
      ["180 dias", "2027-01-02", false],
      ["181 dias", "2027-01-01", true],
      ["nunca verificado", null, false],
    ])("%s", (_, verifiedAt, expected) => {
      expect(place.isOutdated({ verified_at: verifiedAt }, now)).toBe(expected);
    });

    test("conta os dias no horário de Fortaleza", () => {
      // Já é dia 2 em UTC, mas ainda é dia 1 em Fortaleza
      const lateNight = new Date("2027-07-02T01:00:00Z");

      expect(place.isOutdated({ verified_at: "2027-01-02" }, lateNight)).toBe(
        false,
      );
    });
  });
});

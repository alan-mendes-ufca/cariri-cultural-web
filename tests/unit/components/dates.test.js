import { formatRelativeDay, formatTime } from "components/dates";

const fridayMorning = new Date("2027-01-01T08:00:00-03:00");

describe("components/dates.js", () => {
  describe(".formatRelativeDay()", () => {
    test.each([
      ["mais tarde, no mesmo dia", "2027-01-01T17:00:00-03:00", "hoje"],
      // Em UTC já é dia 2: o que vale é o fuso de Fortaleza.
      ["perto da meia-noite", "2027-01-01T23:30:00-03:00", "hoje"],
      ["no dia seguinte", "2027-01-02T00:00:00-03:00", "amanhã"],
      ["dois dias depois", "2027-01-03T09:00:00-03:00", "domingo"],
      ["uma semana depois", "2027-01-08T09:00:00-03:00", "sexta-feira"],
    ])("%s", (_, value, expected) => {
      expect(formatRelativeDay(value, fridayMorning)).toBe(expected);
    });
  });

  describe(".formatTime()", () => {
    test.each([
      ["2027-01-01T09:00:00-03:00", "9h"],
      ["2027-01-01T17:30:00-03:00", "17h30"],
      ["2027-01-01T00:00:00-03:00", "0h"],
    ])("%s", (value, expected) => {
      expect(formatTime(value)).toBe(expected);
    });
  });
});

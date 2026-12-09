import { describe, expect, test } from "bun:test";
import { weekDaysUntilSunday } from "./weekSchedule";

const iso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

describe("Schemat visar bara innevarande vecka", () => {
  test("en onsdag visar onsdag fram till och med söndag", () => {
    const days = weekDaysUntilSunday(new Date("2026-12-09T12:00:00+01:00")).map(iso);
    expect(days).toEqual(["2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13"]);
  });

  test("en lördag visar lördag och söndag", () => {
    const days = weekDaysUntilSunday(new Date("2026-12-12T12:00:00+01:00")).map(iso);
    expect(days).toEqual(["2026-12-12", "2026-12-13"]);
  });

  test("en söndag visar bara söndagen", () => {
    const days = weekDaysUntilSunday(new Date("2026-12-13T12:00:00+01:00")).map(iso);
    expect(days).toEqual(["2026-12-13"]);
  });

  test("en måndag visar hela veckan", () => {
    const days = weekDaysUntilSunday(new Date("2026-12-07T12:00:00+01:00")).map(iso);
    expect(days).toHaveLength(7);
    expect(days[0]).toBe("2026-12-07");
    expect(days[6]).toBe("2026-12-13");
  });
});

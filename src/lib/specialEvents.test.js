import { describe, expect, test } from "bun:test";
import {
  SANTA_VISIT,
  shouldShowSantaVisit,
  withSantaVisitOverride,
} from "./specialEvents";

const regularShow = (startTime) => ({
  playlist: `Ordinarie show ${startTime}`,
  startDate: "2026-11-28",
  endDate: "2026-12-24",
  startTime,
  endTime: "24:00",
  enabled: 1,
  day: 6,
});

describe("Tomtens besök 12 december 2026", () => {
  test("ersätter alla ordinarie shower med en show klockan 17:00 som varar 25 minuter", () => {
    const result = withSantaVisitOverride("2026-12-12", [
      regularShow("16:00"),
      regularShow("17:00"),
      regularShow("18:00"),
    ]);

    expect(result).toHaveLength(1);
    expect(result[0].startTime).toBe("17:00");
    expect(result[0].endTime).toBe("17:25");
    expect(SANTA_VISIT.durationMinutes).toBe(25);
  });

  test("lämnar schemat orört på andra datum", () => {
    const regularItems = [regularShow("16:00"), regularShow("17:00"), regularShow("18:00")];
    expect(withSantaVisitOverride("2026-12-19", regularItems)).toEqual(regularItems);
  });

  test("visar informationen fram till midnatt efter evenemanget", () => {
    expect(shouldShowSantaVisit(new Date("2026-12-12T23:59:59+01:00"))).toBe(true);
    expect(shouldShowSantaVisit(new Date("2026-12-13T00:00:00+01:00"))).toBe(false);
  });
});

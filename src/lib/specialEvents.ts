export interface SchedulePlaylistItem {
  playlist: string;
  startDate: string;
  startTime: string;
  endTime: string;
  enabled: number;
  endDate?: string;
  day?: number;
}

export const SANTA_VISIT = {
  date: "2026-12-12",
  hideAfter: "2026-12-13T00:00:00+01:00",
  startTime: "17:00",
  endTime: "17:25",
  durationMinutes: 25,
} as const;

export const shouldShowSantaVisit = (now = new Date()): boolean =>
  now < new Date(SANTA_VISIT.hideAfter);

// Den 12 december ersätter specialshowen alla ordinarie FPP-spelningar.
export const withSantaVisitOverride = (
  date: string,
  regularItems: SchedulePlaylistItem[],
): SchedulePlaylistItem[] => {
  if (date !== SANTA_VISIT.date) return regularItems;

  return [{
    playlist: "Tomten på besök – specialshow",
    startDate: SANTA_VISIT.date,
    endDate: SANTA_VISIT.date,
    startTime: SANTA_VISIT.startTime,
    endTime: SANTA_VISIT.endTime,
    enabled: 1,
    day: 6,
  }];
};

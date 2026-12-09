// Schemat visar bara innevarande vecka: idag fram till och med söndagen.
// Veckan räknas från måndag, enligt svensk convention.
export const weekDaysUntilSunday = (today = new Date()): Date[] => {
  const start = new Date(today);
  start.setHours(12, 0, 0, 0);

  const weekday = start.getDay(); // 0 = söndag, 1 = måndag, ..., 6 = lördag
  const daysToSunday = weekday === 0 ? 0 : 7 - weekday;

  const days: Date[] = [];
  for (let i = 0; i <= daysToSunday; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    days.push(d);
  }
  return days;
};

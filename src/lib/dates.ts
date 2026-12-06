// working-day maths for delivery estimates (England and Wales bank holidays).
// replace the list with the gov.uk bank-holidays.json feed when the build starts.
const bankHolidays = new Set([
  "2026-01-01", "2026-04-03", "2026-04-06", "2026-05-04", "2026-05-25", "2026-08-31", "2026-12-25", "2026-12-28",
  "2027-01-01", "2027-03-26", "2027-03-29", "2027-05-03", "2027-05-31", "2027-08-30", "2027-12-27", "2027-12-28",
]);

function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function isWorkingDay(d: Date) {
  const day = d.getDay();
  return day !== 0 && day !== 6 && !bankHolidays.has(iso(d));
}

export function addWorkingDays(from: Date, days: number) {
  const d = new Date(from);
  let left = days;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    if (isWorkingDay(d)) left--;
  }
  return d;
}

/**
 * posted today by Special Delivery (arrives next working day),
 * processed for `processingDays`, then returned in `returnDays`.
 */
export function estimateBackBy(now: Date, processingDays: number, returnDays: number) {
  const arrives = addWorkingDays(now, 1);
  const dispatched = addWorkingDays(arrives, Math.max(processingDays, 0));
  return addWorkingDays(dispatched, returnDays);
}

export function formatDay(d: Date, locale: string) {
  return new Intl.DateTimeFormat(locale === "ro" ? "ro-RO" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(d);
}

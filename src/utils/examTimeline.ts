export function istDay(now = Date.now()) {
  return new Date(now + 19800000).toISOString().slice(0, 10);
}
export function getDaysUntilDate(
  dateIso?: string | null,
  now = Date.now(),
): number | null {
  if (!dateIso) return null;
  const date = dateIso.slice(0, 10);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  )
    return null;
  const diff = (Date.parse(date) - Date.parse(istDay(now))) / 86400000;
  return diff >= 0 ? diff : null;
}
// A grade alone cannot identify an exam session.
export function getExamDateForGrade(
  date?: string | null,
  _grade?: number | null,
) {
  return date && getDaysUntilDate(date) !== null ? date : null;
}

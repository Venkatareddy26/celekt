const dayMs = 86400000;
export const todayIST = (now = Date.now()) => new Date(now + 19800000).toISOString().slice(0, 10);
const shift = (date, amount) => new Date(Date.parse(date + "T00:00:00Z") + amount * dayMs).toISOString().slice(0, 10);
export function selectedDates(filter, now = Date.now()) {
  const today = todayIST(now);
  if (filter.preset === "custom") return { from: filter.from, to: filter.to };
  if (filter.preset === "yesterday") { const yesterday = shift(today, -1); return { from: yesterday, to: yesterday }; }
  return { from: shift(today, filter.preset === "last7" ? -6 : filter.preset === "last30" ? -29 : 0), to: today };
}
export const dateLabel = date => new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(date + "T00:00:00+05:30"));
export function validCustomRange(from, to, now = Date.now()) {
  return /^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to) && from <= to && to <= todayIST(now) && Date.parse(to) - Date.parse(from) < 366 * dayMs;
}

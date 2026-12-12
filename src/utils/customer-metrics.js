export const customerMetrics = daily => daily?.customer_analytics ?? null;
export const customerCounts = daily => customerMetrics(daily)?.available ? customerMetrics(daily).counts : null;
export const customerGroups = daily => customerMetrics(daily)?.available ? customerMetrics(daily).groups : null;
export const formatCount = value => value == null ? "—" : value.toLocaleString("en-IN");
export const formatPercentage = value => value == null ? "—" : `${value.toFixed(1)}%`;
export function formatDuration(seconds) {
  if (seconds == null) return "—";
  const rounded = Math.round(seconds);
  return rounded >= 60 ? `${Math.floor(rounded / 60)}m ${rounded % 60}s` : `${rounded}s`;
}
export const formatClock = value => value ? new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(value)).toUpperCase() : "—";
export function genderRatio(gender) {
  if (!gender || (!gender.male && !gender.female)) return "—";
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const divisor = gcd(gender.male, gender.female);
  return `${gender.male / divisor}:${gender.female / divisor}`;
}
export function customerPlot(daily) {
  const range = daily?.period?.from_date !== daily?.period?.to_date;
  const label = value => range ? new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(value)) : formatClock(value);
  return customerMetrics(daily)?.available ? (customerMetrics(daily).points || []).map(point => ({ label: label(point.observed_at), visitsIn: point.group_in, visitsOut: point.group_out, occupancy: point.live_occupancy })) : [];
}

import { ShieldCheck, Users } from "lucide-react";
import { useAnalytics } from "../hooks/useAnalytics";
import { MetricGrid } from "./AnalyticsViews";
import { CardHead } from "./ui";
import { GenderDonut } from "./charts";
import { customerCounts, customerGroups, customerMetrics, formatCount, formatPercentage, formatDuration, formatClock, genderRatio } from "../utils/customer-metrics";
import { dailyLabels } from "../utils/daily-footfall";

export function ExclusionStatus() {
  const metrics = customerMetrics(useAnalytics().daily);
  const confirmed = metrics?.available;
  const excluded = metrics?.exclusion?.employees_excluded && metrics?.exclusion?.guards_excluded;
  return <div role="status" className="mb-4 flex items-start gap-2 rounded-lg border border-line bg-surface-2 px-4 py-3 text-xs text-muted"><ShieldCheck size={14} className="mt-0.5 shrink-0" /><p>{confirmed ? excluded ? "Customer analytics only · employees and guards excluded." : "Employee exclusion is disabled. These counts include all supplied roles." : metrics?.message || "Loading confirmed customer activity…"}{metrics?.exclusion?.unconfirmed_periods > 0 && " Earlier records without confirmed exclusion remain saved and are not included in these customer totals."}</p></div>;
}
export function GroupCounts() {
  const { daily } = useAnalytics(), counts = customerCounts(daily), labels = dailyLabels(daily);
  return <MetricGrid items={[
    { label: "Group IN", value: formatCount(counts?.group_in), detail: `Arriving groups · ${labels.caption}` },
    { label: "Group OUT", value: formatCount(counts?.group_out), detail: `Leaving groups · ${labels.caption}` },
    { label: "Walk-IN", value: formatCount(counts?.walk_in), detail: "Individual customer entries · each group member counted separately" },
    { label: "Walk-OUT", value: formatCount(counts?.walk_out), detail: "Individual customer exits · each group member counted separately" }
  ]} />;
}
export function OccupancyMetric() {
  const { daily } = useAnalytics(), counts = customerCounts(daily), metrics = customerMetrics(daily);
  return <MetricGrid columns={3} items={[
    { label: daily?.period?.current ? "Live occupancy" : "Occupancy at period end", value: formatCount(counts?.live_occupancy), detail: "Confirmed customer entries without a reliably matched exit · carries across midnight" },
    { label: "Pending visits", value: formatCount(metrics?.pending_visits), detail: "Open customer visits retained across dates and restarts" },
    { label: "Unresolved visits", value: formatCount(metrics?.unresolved_visits), detail: "Exits awaiting a reliable entry/exit match · excluded from stay and bounce" }
  ]} />;
}
export function ConversionMetrics() {
  const groups = customerGroups(useAnalytics().daily);
  return <section className="mb-5"><h2 className="mb-3 text-base font-semibold">Group conversion</h2><MetricGrid columns={3} items={[
    { label: "Converted groups", value: formatCount(groups?.converted), detail: "Group outcomes supplied by the sender" },
    { label: "Non-converted groups", value: formatCount(groups?.non_converted), detail: "Group outcomes supplied by the sender" },
    { label: "Conversion", value: formatPercentage(groups?.conversion_percentage), detail: "Converted ÷ classified groups · unavailable until outcomes are supplied" }
  ]} /></section>;
}
export function StayBounceMetrics() {
  const groups = customerGroups(useAnalytics().daily);
  return <section className="mb-5"><h2 className="mb-3 text-base font-semibold">Group stay and bounce</h2><MetricGrid items={[
    { label: "Stay count", value: formatCount(groups?.stay_count), detail: "Completed group visits longer than 5 minutes" },
    { label: "Stay", value: formatPercentage(groups?.stay_percentage), detail: "Stayed groups ÷ completed matched groups" },
    { label: "Bounce count", value: formatCount(groups?.bounce_count), detail: "Completed group visits of 5 minutes or less" },
    { label: "Bounce", value: formatPercentage(groups?.bounce_percentage), detail: "Bounced groups ÷ completed matched groups" },
    { label: "Average visit duration", value: formatDuration(groups?.average_visit_duration_seconds), detail: "Average across completed group visits with supplied durations" }
  ]} /></section>;
}
export function GenderMetrics() {
  const metrics = customerMetrics(useAnalytics().daily), gender = metrics?.available ? metrics.gender : null;
  return <section className="card mb-5 p-5"><CardHead title="Gender distribution" subtitle="Customer aggregates supplied by the sender." right={<Users size={15} className="text-muted" />} /><div className="mt-5 flex flex-wrap items-center gap-8"><GenderDonut male={gender?.male ?? null} female={gender?.female ?? null} unknown={gender?.unknown ?? null} /><dl className="min-w-[180px] flex-1 space-y-4 text-sm">{[["Male", gender?.male, gender?.male_percentage], ["Female", gender?.female, gender?.female_percentage], ["Unknown", gender?.unknown, gender?.unknown_percentage]].map(([label, count, percentage]) => <div className="flex items-baseline justify-between gap-4" key={label}><dt className="text-muted">{label}</dt><dd className="num">{formatCount(count)} <span className="ml-3 text-xs text-muted">{formatPercentage(percentage)}</span></dd></div>)}<div className="flex justify-between gap-4 border-t border-line pt-4"><dt className="text-muted">Male : female</dt><dd className="num font-medium">{genderRatio(gender)}</dd></div></dl></div></section>;
}
export function StoreTimings() {
  const { daily } = useAnalytics(), timings = daily?.store_timings;
  const delay = value => value == null ? "—" : value === 0 ? "On time" : `${value.toLocaleString("en-IN", { maximumFractionDigits: 1 })} min`;
  if (timings?.days?.length > 1) return <section className="card mb-5 overflow-hidden"><div className="p-5"><CardHead title="Store timings · IST" subtitle="Actual opening and closing retained separately for each date." /></div><div className="max-h-96 overflow-auto"><table className="w-full whitespace-nowrap text-left text-xs"><thead className="sticky top-0 bg-surface-2"><tr>{['Date', 'Opened', 'Closed', 'Late opening', 'Early closing'].map(label => <th className="px-4 py-3 font-medium" key={label}>{label}</th>)}</tr></thead><tbody>{timings.days.map(day => <tr className="border-t border-line" key={day.date}><td className="px-4 py-3">{day.date}</td><td className="px-4 py-3">{formatClock(day.opened_at)}</td><td className="px-4 py-3">{formatClock(day.closed_at)}</td><td className="px-4 py-3">{delay(day.late_opening_minutes)}</td><td className="px-4 py-3">{delay(day.early_closing_minutes)}</td></tr>)}</tbody></table></div></section>;
  return <section className="mb-5"><h2 className="mb-3 text-base font-semibold">Store timings · IST</h2><MetricGrid items={[
    { label: "Opening time", value: formatClock(timings?.opened_at), detail: `Scheduled ${formatClock(timings?.scheduled_open || daily?.period?.opens_at)} · actual opening supplied by the store` },
    { label: "Closing time", value: formatClock(timings?.closed_at), detail: `Scheduled ${formatClock(timings?.scheduled_close || daily?.period?.closes_at)} · actual closing supplied by the store` },
    { label: "Late opening", value: delay(timings?.late_opening_minutes), detail: "Actual opening compared with the scheduled opening" },
    { label: "Early closing", value: delay(timings?.early_closing_minutes), detail: "Actual closing compared with the scheduled closing" }
  ]} /></section>;
}

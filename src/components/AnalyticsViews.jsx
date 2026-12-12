import { Activity } from "lucide-react";
import { useAnalytics } from "../hooks/useAnalytics";
import { CardHead } from "./ui";
import { customerMetrics, customerPlot } from "../utils/customer-metrics";
import { dailyLabels } from "../utils/daily-footfall";
import { FootfallChart } from "./charts";
export function MetricGrid({ items, columns = 4 }) {
  return <div className={`mb-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 ${columns === 3 ? 'xl:grid-cols-3' : 'xl:grid-cols-4'}`}>
    {items.map(item => <section className="card min-w-0 p-5" key={item.label} aria-label={item.label}><div className="flex items-center justify-between gap-2"><h3 className="label text-xs">{item.label}</h3><Activity size={15} className="shrink-0 text-muted" /></div><p className="num mt-5 text-4xl font-medium tracking-tight text-ink">{item.value}</p><p className="mt-4 text-xs leading-relaxed text-muted">{item.detail}</p></section>)}
  </div>;
}
export function DailyFootfallChart() {
  const { daily, dailyError, dailyLoading } = useAnalytics(), rows = customerPlot(daily), metrics = customerMetrics(daily), labels = dailyLabels(daily);
  return <section className="card mb-4 p-5" aria-label="Daily group count trend"><CardHead title="Groups through the selected dates" subtitle={`Group IN and Group OUT · ${labels.hours}`} />{dailyError || !rows.length ? <p className="py-12 text-sm text-muted">{dailyError || metrics?.message || (dailyLoading ? "Loading customer counts…" : "Customer counts will appear when supplied.")}</p> : <div className="mt-5"><FootfallChart data={rows} height={276} /></div>}<p className="mt-3 text-xs text-muted">Midnight-to-midnight IST dates · refreshes every 2 seconds.</p></section>;
}

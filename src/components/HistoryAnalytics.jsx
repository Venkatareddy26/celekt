import { useAnalytics } from '../hooks/useAnalytics';
import { CardHead } from './ui';
import { FootfallChart } from './charts';
import { formatCount, formatPercentage, formatClock } from '../utils/customer-metrics';
import { dateLabel } from '../utils/date-range';
export function DailyHistoryTable() {
  const { daily } = useAnalytics();
  return <section className="card mb-5 overflow-hidden"><div className="p-5"><CardHead title="Date-wise customer activity" subtitle="Each date retains its own totals. Range percentages use combined counts." /></div><div className="max-h-[480px] overflow-auto"><table className="w-full whitespace-nowrap text-left text-xs"><thead className="sticky top-0 bg-surface-2 text-muted"><tr>{['Date', 'Group IN', 'Group OUT', 'Walk-IN', 'Walk-OUT', 'Occupancy at day end', 'Stay', 'Bounce', 'Conversion'].map(label => <th className="px-4 py-3 font-medium" key={label}>{label}</th>)}</tr></thead><tbody>{(daily?.daily || []).map(day => <tr className="border-t border-line" key={day.date}><td className="px-4 py-3">{dateLabel(day.date)}</td>{[day.group_in, day.group_out, day.walk_in, day.walk_out, day.live_occupancy].map((value, index) => <td className="num px-4 py-3" key={index}>{formatCount(value)}</td>)}{[day.metrics.stay_percentage, day.metrics.bounce_percentage, day.metrics.conversion_percentage].map((value, index) => <td className="num px-4 py-3" key={index}>{formatPercentage(value)}</td>)}</tr>)}</tbody></table></div></section>;
}
export function HourlyFootfall() {
  const { daily } = useAnalytics(), range = daily?.period?.from_date !== daily?.period?.to_date;
  const rows = (daily?.hourly || []).map(hour => ({ label: range ? new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric' }).format(new Date(hour.observed_at)) : formatClock(hour.observed_at), visitsIn: hour.group_in, visitsOut: hour.group_out }));
  return <section className="card mb-5 p-5"><CardHead title="Hourly footfall" subtitle="Confirmed group entries and exits in each hour · IST" />{rows.length ? <div className="mt-4"><FootfallChart data={rows} height={250} /></div> : <p className="py-10 text-sm text-muted">No confirmed crossings in the selected dates.</p>}</section>;
}

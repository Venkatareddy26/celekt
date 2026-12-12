import { PageHeader } from "../components/PageHeader";
import { GroupCounts, OccupancyMetric, ExclusionStatus } from "../components/CustomerMetrics";
import { DailyFootfallChart } from "../components/AnalyticsViews";
import { useAnalytics } from "../hooks/useAnalytics";
import { dailyLabels } from "../utils/daily-footfall";
import { exportDailyFootfallCsv } from "../utils/snapshot-export";
import { HourlyFootfall } from '../components/HistoryAnalytics';
export function Footfall() {
  const { daily, selection } = useAnalytics();
  return <div><PageHeader title="Footfall" description={`Group counts and individual customer entries and exits · ${dailyLabels(daily).hours}. Counts refresh every 2 seconds.`} actions={<button className="btn" disabled={!daily?.customer_analytics?.available} onClick={() => exportDailyFootfallCsv(daily, selection)}>Export daily totals</button>} /><ExclusionStatus /><GroupCounts /><OccupancyMetric /><DailyFootfallChart /><HourlyFootfall /></div>;
}

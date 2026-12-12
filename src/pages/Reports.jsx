import { PageHeader } from "../components/PageHeader";
import { GroupCounts, OccupancyMetric, ExclusionStatus, ConversionMetrics, StayBounceMetrics, GenderMetrics, StoreTimings } from "../components/CustomerMetrics";
import { DailyFootfallChart } from "../components/AnalyticsViews";
import { useAnalytics } from "../hooks/useAnalytics";
import { exportDailyFootfallCsv } from "../utils/snapshot-export";
import { DailyHistoryTable, HourlyFootfall } from '../components/HistoryAnalytics';
export function Reports() {
  const { daily, selection } = useAnalytics();
  return <div><PageHeader title="Customer history" description="Customer activity for the selected dates. Records remain saved across midnight and restarts. Range percentages use combined counts." actions={<button className="btn" disabled={!daily?.customer_analytics?.available} onClick={() => exportDailyFootfallCsv(daily, selection)}>Export selected dates</button>} /><ExclusionStatus /><GroupCounts /><OccupancyMetric /><DailyHistoryTable /><DailyFootfallChart /><HourlyFootfall /><ConversionMetrics /><StayBounceMetrics /><GenderMetrics /><StoreTimings /></div>;
}

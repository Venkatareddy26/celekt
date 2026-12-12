import { PageHeader } from "../components/PageHeader";
import { ExclusionStatus, GroupCounts, OccupancyMetric, GenderMetrics } from "../components/CustomerMetrics";
export function Customers() {
  return <div><PageHeader title="Customers" description="Individual customer entries, exits, live occupancy and supplied gender distribution. Employees and guards are excluded from these totals." /><ExclusionStatus /><GroupCounts /><OccupancyMetric /><GenderMetrics /></div>;
}

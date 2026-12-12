import { PageHeader } from "../components/PageHeader";
import { GroupCounts, OccupancyMetric, ExclusionStatus } from "../components/CustomerMetrics";
import { LiveFeed } from "../components/LiveCameraFeed";
export function LiveStore() {
  return <div><PageHeader title="Live store" description="Live entrance video, group counts and individual customer activity. Counts refresh every 2 seconds." /><ExclusionStatus /><GroupCounts /><OccupancyMetric /><section className="card p-4"><h2 className="mb-3 text-base font-semibold">Live entrance</h2><LiveFeed controls /><p className="mt-3 text-xs text-muted">Video may have a short playback delay. Customer counts are updated separately.</p></section></div>;
}

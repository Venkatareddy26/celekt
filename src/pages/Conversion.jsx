import { PageHeader } from "../components/PageHeader";
import { ExclusionStatus, ConversionMetrics, StayBounceMetrics } from "../components/CustomerMetrics";
export function Conversion() {
  return <div><PageHeader title="Group performance" description="Conversion, stay and bounce are measured for groups. Individual people counts are reported separately." /><ExclusionStatus /><ConversionMetrics /><StayBounceMetrics /></div>;
}

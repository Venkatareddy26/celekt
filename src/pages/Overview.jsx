import { useState } from "react";
import { ArrowRight, ArrowUpRight, Camera, Download, Footprints, Pause, Play, Users } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Badge, CardHead, KpiCard, MiniStat } from "../components/ui";
import { LiveFeed } from "../components/LiveCameraFeed";
import { FootfallChart } from "../components/charts";
import { ExclusionStatus, ConversionMetrics, StayBounceMetrics, GenderMetrics, StoreTimings } from "../components/CustomerMetrics";
import { useAnalytics } from "../hooks/useAnalytics";
import { customerCounts, customerMetrics, customerPlot, formatCount } from "../utils/customer-metrics";
import { dailyLabels } from "../utils/daily-footfall";
import { exportDailyFootfallCsv } from "../utils/snapshot-export";
import { store } from "../utils/data";

export function Overview({ onNavigate }) {
  const { daily, dailyError, dailyLoading, selection } = useAnalytics();
  const [feedPaused, setFeedPaused] = useState(false);
  const counts = customerCounts(daily), metrics = customerMetrics(daily), plot = customerPlot(daily), labels = dailyLabels(daily);
  return <div>
    <PageHeader title="Store overview" description={`Customer activity at ${store.locality} for the selected dates. Group IN and Group OUT are the main counts. Individual people are counted separately. Daily totals reset at midnight IST; open visits carry forward.`} actions={<><button className="btn" disabled={!metrics?.available} onClick={() => exportDailyFootfallCsv(daily, selection)}><Download size={13} />Export</button><button className="btn btn-primary" onClick={() => onNavigate("live")}><Camera size={13} />View live entrance<ArrowRight size={13} /></button></>} />
    <ExclusionStatus />
    <div className="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard label="Group IN" value={formatCount(counts?.group_in)} unit={counts ? "groups" : undefined} icon={<Footprints size={14} />} foot={`${labels.caption} · ${labels.hours}`} spark={plot.map(point => point.visitsIn)} />
      <KpiCard label="Group OUT" value={formatCount(counts?.group_out)} unit={counts ? "groups" : undefined} icon={<Footprints size={14} />} foot={`${labels.caption} · ${labels.hours}`} spark={plot.map(point => point.visitsOut)} sparkColor="#2F5D4A" />
      <KpiCard label="Walk-IN" value={formatCount(counts?.walk_in)} unit={counts ? "people" : undefined} icon={<Users size={14} />} foot="Total individual customer entries" />
      <KpiCard label="Walk-OUT" value={formatCount(counts?.walk_out)} unit={counts ? "people" : undefined} icon={<Users size={14} />} foot="Total individual customer exits" />
    </div>
    <div className="my-3.5 grid grid-cols-1 gap-3.5 xl:grid-cols-12">
      <section className="card p-5 xl:col-span-7" aria-label="Daily group counts">
        <CardHead title="Groups through the day" subtitle={`Group IN and Group OUT · ${labels.hours}`} right={<div className="hidden gap-4 text-[10px] text-muted sm:flex"><span>Group IN</span><span>Group OUT</span></div>} />
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4"><div><span className="num text-3xl font-medium">{formatCount(counts?.group_in)}</span><span className="ml-2 text-xs text-muted">groups entered · selected dates</span></div><MiniStat label={daily?.period?.current === false ? "Occupancy at period end" : "Live occupancy"} value={formatCount(counts?.live_occupancy)} sub="Open customer visits · carries across midnight" /></div>
        <div className="relative mt-4" aria-busy={dailyLoading}><FootfallChart data={plot} height={276} />{(dailyError || !plot.length) && <div className="absolute inset-0 flex items-center justify-center bg-surface/80 px-8 text-center text-xs text-muted">{dailyError || metrics?.message || (dailyLoading ? "Loading customer counts…" : "Customer counts will appear when supplied.")}</div>}</div>
        <div className="mt-3 flex justify-between gap-3 border-t border-line pt-3 text-[10px] text-muted"><span>Full trading day · refreshes every 2 seconds</span><button onClick={() => onNavigate("footfall")} className="flex items-center gap-1">Footfall detail<ArrowUpRight size={12} /></button></div>
      </section>
      <section className="card overflow-hidden xl:col-span-5" aria-labelledby="live-entrance-title">
        <div className="flex items-start justify-between gap-3 p-4"><div><div className="flex items-center gap-2"><h2 id="live-entrance-title" className="text-sm font-semibold">Live entrance</h2><Badge tone="moss" dot>Live CCTV</Badge></div><p className="mt-1 text-xs text-muted">{selection.camera} · private entrance camera</p></div><div className="flex gap-1.5"><button className="btn btn-icon" aria-label={feedPaused ? "Resume camera" : "Pause camera"} onClick={() => setFeedPaused(value => !value)}>{feedPaused ? <Play size={13} /> : <Pause size={13} />}</button><button className="btn btn-icon" aria-label="Open live store" onClick={() => onNavigate("live")}><ArrowUpRight size={13} /></button></div></div>
        <div className="px-3 pb-3"><LiveFeed paused={feedPaused} onTogglePause={() => setFeedPaused(value => !value)} /></div><div className="grid grid-cols-3 divide-x divide-line border-t border-line"><MiniStat label="Group IN" value={formatCount(counts?.group_in)} sub="Today" className="p-3" /><MiniStat label="Group OUT" value={formatCount(counts?.group_out)} sub="Today" className="p-3" /><MiniStat label="Live occupancy" value={formatCount(counts?.live_occupancy)} sub="Customers inside" className="p-3" /></div>
      </section>
    </div>
    <ConversionMetrics /><StayBounceMetrics /><GenderMetrics /><StoreTimings />
  </div>;
}

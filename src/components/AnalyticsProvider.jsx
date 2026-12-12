import { useEffect, useState } from "react";
import { AnalyticsContext } from "../hooks/useAnalytics";
import { apiRequest } from "../api/client";
import { DASHBOARD_REFRESH_MS } from "../utils/refresh";
import { selectedDates } from "../utils/date-range";
const preferenceKey = "celkon-dashboard-selection-v1";
function initialSelection() {
  try {
    const value = JSON.parse(localStorage.getItem(preferenceKey) || "null");
    if (value && /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,95}$/.test(value.camera)) return { source: "live", camera: value.camera };
  } catch {}
  return { source: "live", camera: "CAM-01" };
}
export function AnalyticsProvider({ children }) {
  const [selection, setSelection] = useState(initialSelection);
  const [received, setReceived] = useState(null);
  const [day, setDay] = useState({ selection: "", data: null, error: null });
  const [connection, setConnection] = useState({ selection: "", state: "connecting" });
  const [discovery, setDiscovery] = useState([]);
  const [now, setNow] = useState(Date.now);
  const [filter, setFilter] = useState({ preset: "today" });
  const dates = selectedDates(filter, now);
  const key = `live:${selection.camera}:${dates.from}:${dates.to}`;
  useEffect(() => {
    const update = () => setNow(Date.now());
    const timer = setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("focus", update);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", update); window.removeEventListener("focus", update); };
  }, []);
  useEffect(() => { try { localStorage.setItem(preferenceKey, JSON.stringify(selection)); } catch {} }, [selection]);
  useEffect(() => {
    let disposed = false, reading = false;
    const controller = new AbortController();
    async function refresh() {
      if (reading || disposed) return;
      reading = true;
      const query = new URLSearchParams({ source_kind: "live", camera_id: selection.camera });
      try {
        const [summaryResult, cameraResult, dailyResult] = await Promise.allSettled([
          apiRequest(`/api/v1/dashboard/summary?${query}`, { signal: controller.signal }),
          apiRequest("/api/v1/dashboard/cameras?source_kind=live", { signal: controller.signal }),
          apiRequest(`/api/v1/dashboard/analytics?${new URLSearchParams({ camera_id: selection.camera, from_date: dates.from, to_date: dates.to })}`, { signal: controller.signal })
        ]);
        if (disposed) return;
        const summary = summaryResult.status === "fulfilled" ? summaryResult.value : null;
        const summaryValid = summary?.source_kind === "live" && summary.camera_id === selection.camera && typeof summary.waiting_for_pipeline === "boolean";
        const dailyValid = dailyResult.status === "fulfilled" && dailyResult.value?.camera_id === selection.camera && dailyResult.value?.period?.business_date;
        setConnection({ selection: key, state: summaryValid || dailyValid ? "connected" : "reconnecting" });
        if (summaryValid) setReceived({ selection: key, summary });
        const cameras = cameraResult.status === "fulfilled" ? cameraResult.value : null;
        if (cameras?.source_kind === "live" && Array.isArray(cameras.camera_ids)) setDiscovery(cameras.camera_ids);
        if (dailyValid) setDay({ selection: key, data: dailyResult.value, error: null });
        else setDay(current => ({ selection: key, data: current.selection === key ? current.data : null, error: dailyResult.status === "rejected" ? dailyResult.reason.message : "Daily customer counts are unavailable." }));
      } finally { reading = false; }
    }
    void refresh();
    const timer = setInterval(() => { void refresh(); }, DASHBOARD_REFRESH_MS);
    return () => { disposed = true; clearInterval(timer); controller.abort(); };
  }, [key, selection.camera, dates.from, dates.to]);
  const value = {
    selection, select: value => setSelection({ source: "live", camera: value.camera }), now, filter, setFilter, dates,
    daily: day.selection === key ? day.data : null,
    dailyError: day.selection === key ? day.error : null,
    dailyLoading: day.selection !== key || (!day.data && !day.error),
    summary: received?.selection === key ? received.summary : null,
    connection: connection.selection === key ? connection.state : "connecting",
    cameras: discovery
  };
  return <AnalyticsContext.Provider value={value}>{children}</AnalyticsContext.Provider>;
}

import { useCallback, useEffect, useState } from "react";
import { Sidebar } from "../components/Sidebar";
import { Topbar } from "../components/Topbar";
import { CommandPalette } from "../components/CommandPalette";
import { Overview } from "../pages/Overview";
import { LiveStore } from "../pages/LiveStore";
import { Footfall } from "../pages/Footfall";
import { Conversion } from "../pages/Conversion";
import { Customers } from "../pages/Customers";
import { Reports } from "../pages/Reports";
import { Settings } from "../pages/Settings";
import { allPages, pageFromHash } from "../routes/navigation";
import { store } from "../utils/data";
import { useAnalytics } from "../hooks/useAnalytics";
import { DateRangeFilter } from "../components/DateRangeFilter";
export function DashboardLayout() {
	const { connection } = useAnalytics();
	const [page, setPage] = useState(() => pageFromHash(window.location.hash));
	const [mobileOpen, setMobileOpen] = useState(false);
	const [paletteOpen, setPaletteOpen] = useState(false);
	const navigate = useCallback((next) => {
		window.location.hash = `/${next}`;
		setPage(next);
		setMobileOpen(false);
	}, []);
	useEffect(() => {
		function onHashChange() {
			setPage(pageFromHash(window.location.hash));
		}
		window.addEventListener("hashchange", onHashChange);
		return () => window.removeEventListener("hashchange", onHashChange);
	}, []);
	useEffect(() => {
		const active = allPages.find((item) => item.key === page) ?? allPages[0];
		document.title = `${active.label} · Celekt Store Intelligence`;
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	}, [page]);
	useEffect(() => {
		document.body.style.overflow = mobileOpen ? "hidden" : "";
		return () => {
			document.body.style.overflow = "";
		};
	}, [mobileOpen]);
	useEffect(() => {
		function onKeyDown(event) {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				setPaletteOpen((open) => !open);
			}
			if (event.key === "Escape") {
				setMobileOpen(false);
			}
		}
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, []);
	const activeLabel = allPages.find((item) => item.key === page)?.label ?? "Overview";
	return <div className="min-h-screen">
      <Sidebar active={page} onNavigate={navigate} open={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-[254px]">
        <Topbar activeLabel={activeLabel} onMenu={() => setMobileOpen(true)} onSearch={() => setPaletteOpen(true)} onNavigate={navigate} />

        <main className="flex-1 px-4 py-5 lg:px-8 lg:py-7">
          <div className="mx-auto w-full max-w-[1480px]" key={page}>
            <DateRangeFilter />
            {page === "overview" && <Overview onNavigate={navigate} />}
            {page === "live" && <LiveStore onNavigate={navigate} />}
            {page === "footfall" && <Footfall />}
            {page === "conversion" && <Conversion onNavigate={navigate} />}
            {page === "customers" && <Customers onNavigate={navigate} />}
            {page === "reports" && <Reports onNavigate={navigate} />}
            {page === "settings" && <Settings />}
          </div>
        </main>

        <footer className="border-t border-line/80 px-4 py-4 lg:px-8">
          <div className="mx-auto flex w-full max-w-[1480px] flex-wrap items-center justify-between gap-2 text-[9px] text-faint">
            <span>
              © 2026 {store.name} Retail · Store Intelligence
            </span>
            <span className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4e8f70]" />
                Live updates: {connection}
              </span>
              <span>Customer activity · employees and guards excluded</span>
              <button type="button" onClick={() => navigate("reports")} className="transition hover:text-ink-2">
                Daily report
              </button>
            </span>
          </div>
        </footer>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onNavigate={navigate} />
    </div>;
}

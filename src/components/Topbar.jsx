import { useEffect, useRef, useState } from "react";
import { Bell, CalendarDays, ChevronRight, Menu, Search } from "lucide-react";
import { Avatar } from "./ui";
import { store } from "../utils/data";
import { useAnalytics } from "../hooks/useAnalytics";
import { pipelineStatus } from "../utils/pipeline-status";
import { useAuth } from "../hooks/useAuth";
export function Topbar({ activeLabel, onMenu, onSearch, onNavigate }) {
	const [open, setOpen] = useState(false);
	const [accountOpen, setAccountOpen] = useState(false);
	const [signOutError, setSignOutError] = useState("");
	const { user, signOut } = useAuth();
	const panel = useRef(null);
	const accountPanel = useRef(null);
	const { connection, summary, now, historyError, selection,daily,dailyError } = useAnalytics();
	const { notices } = pipelineStatus(connection, summary, now, historyError,daily,dailyError);
	useEffect(() => {
		if (!open) return;
		const onKey = (event) => {
			if (event.key === "Escape") setOpen(false);
		};
		const onPointer = (event) => {
			if (panel.current && !panel.current.contains(event.target)) setOpen(false);
		};
		document.addEventListener("keydown", onKey);
		document.addEventListener("mousedown", onPointer);
		return () => {
			document.removeEventListener("keydown", onKey);
			document.removeEventListener("mousedown", onPointer);
		};
	}, [open]);
	useEffect(() => {
		if (!accountOpen) return;
		const onKey = (event) => {
			if (event.key === "Escape") setAccountOpen(false);
		};
		const onPointer = (event) => {
			if (accountPanel.current && !accountPanel.current.contains(event.target)) setAccountOpen(false);
		};
		document.addEventListener("keydown", onKey);
		document.addEventListener("mousedown", onPointer);
		return () => {
			document.removeEventListener("keydown", onKey);
			document.removeEventListener("mousedown", onPointer);
		};
	}, [accountOpen]);
	const date = new Intl.DateTimeFormat("en-IN", {
		weekday: "short",
		day: "numeric",
		month: "short",
		timeZone: "Asia/Kolkata"
	}).format(now);
	return <header className="store-topbar sticky top-0 z-30 flex h-[58px] items-center gap-3 border-b border-line/80 bg-canvas/80 px-4 backdrop-blur-xl lg:px-8">
    <button className="btn btn-icon -ml-1 shrink-0 border-transparent lg:hidden" onClick={onMenu} aria-label="Open navigation"><Menu size={17} /></button>
    <div className="hidden min-w-0 items-center gap-2 text-[11.5px] sm:flex"><span className="text-muted">Stores</span><ChevronRight size={11} /><span>{store.locality}</span><ChevronRight size={11} /><span className="font-medium">{activeLabel}</span></div>
    <div className="topbar-controls ml-auto flex items-center gap-1.5 sm:gap-2">
      <div className="topbar-status hidden items-center gap-2 rounded-full border border-[#dbe6dd] bg-[#f0f6f1] py-1 pl-2 pr-2.5 xl:flex"><span className={connection === "connected" ? "h-1.5 w-1.5 rounded-full bg-[#4e8f70] shadow-[0_0_0_3px_rgba(78,143,112,0.1)]" : "h-1.5 w-1.5 rounded-full bg-faint"} /><span className="text-[10px] font-medium tracking-[0.01em] text-[#426a55]">Live updates: {connection}</span></div>
      <span className="topbar-date hidden items-center gap-1.5 rounded-[8px] border border-line bg-surface/60 px-2.5 py-[7px] text-[10.5px] text-ink-2 md:flex"><CalendarDays size={13} />{date}</span>
      <button type="button" onClick={onSearch} className="topbar-search hidden h-9 w-[192px] items-center gap-2 rounded-[8px] border border-line bg-surface/70 px-2.5 text-[11.5px] text-muted transition hover:border-line-strong hover:bg-surface sm:flex" aria-label="Search or jump to a page"><Search size={13} strokeWidth={1.8} /><span>Search or jump to…</span><span className="ml-auto flex items-center gap-0.5"><kbd className="kbd">⌘</kbd><kbd className="kbd">K</kbd></span></button>
      <button type="button" onClick={onSearch} aria-label="Search" className="topbar-icon btn btn-icon sm:hidden"><Search size={15} strokeWidth={1.8} /></button>
      <div className="relative" ref={panel}><button className="topbar-icon btn btn-icon relative" aria-label="Notifications" aria-expanded={open} aria-controls="pipeline-notifications" onClick={() => setOpen(!open)}><Bell size={16} />{notices.length > 0 && <span aria-hidden="true" className="absolute -right-1 -top-1 rounded-full bg-accent px-1.5 py-0.5 text-[10px] text-white">{notices.length}</span>}</button>
        {open && <section id="pipeline-notifications" aria-label="Store notifications" className="absolute right-0 top-11 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-surface p-4 shadow-float">
          <h2 className="text-sm font-semibold">Store notifications</h2>
          <p className="mt-2 text-xs text-muted">{selection.camera} · Live entrance · {connection}</p>
          <div className="mt-3 max-h-72 space-y-3 overflow-y-auto" aria-live="polite">
            {notices.length ? notices.map((notice) => <div key={notice.id} className="rounded-lg border border-line bg-surface-2 p-3"><h3 className={`text-sm font-medium ${notice.severity === "warning" ? "text-accent" : "text-ink"}`}>{notice.title}</h3><p className="mt-1 text-xs leading-relaxed text-muted">{notice.detail}</p></div>) : <p className="text-sm text-muted">No active data alerts for this selection.</p>}
          </div>
          <button className="btn mt-3" onClick={() => {
		setOpen(false);
		onNavigate("reports");
	}}>View daily report</button>
        </section>}
      </div>
      <span className="mx-1 hidden h-5 w-px bg-line sm:block" /><div className="relative" ref={accountPanel}><button className="topbar-profile flex items-center gap-2.5 rounded-full p-0.5 transition hover:opacity-85 sm:rounded-[8px] sm:py-1 sm:pl-1 sm:pr-2" aria-label="Store profile" aria-expanded={accountOpen} onClick={() => setAccountOpen(!accountOpen)}><Avatar initials={store.initials} tone="dark" size={27} /><span className="hidden text-left lg:block"><span className="block text-[10.5px] font-medium leading-tight text-ink">{store.manager}</span><span className="block text-[8.5px] leading-tight text-muted">Store manager</span></span></button>
      {accountOpen && <section className="absolute right-0 top-12 z-40 w-60 rounded-xl border border-line bg-surface p-4 shadow-float" aria-label="Account menu"><p className="text-xs text-muted">{user ? `Signed in as ${user.username}` : 'No active backend session'}</p><button className="btn mt-3 w-full" onClick={() => {
		setAccountOpen(false);
		onNavigate("settings");
	}}>Store settings</button>{user && <button className="btn mt-2 w-full" onClick={() => {
		void signOut().catch((failure) => setSignOutError(failure.message));
	}}>Sign out</button>}{signOutError && <p className="mt-2 text-xs text-accent" role="alert">{signOutError}</p>}</section>}</div>
    </div>
  </header>;
}

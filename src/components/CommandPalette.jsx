import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Download, Search } from "lucide-react";
import { allPages } from "../routes/navigation";
import { exportDailyFootfallCsv } from "../utils/snapshot-export";
import { useAnalytics } from "../hooks/useAnalytics";
import { useToast } from "./Toast";
import { cn } from "../utils/utils";
export function CommandPalette({ open, onClose, onNavigate }) {
	const [query, setQuery] = useState("");
	const [activeIndex, setActiveIndex] = useState(0);
	const inputRef = useRef(null);
	const notify = useToast();
	const { daily, selection } = useAnalytics();
	const results = useMemo(() => {
		const actions = [{
			kind: "action",
			key: "export-groups",
			label: "Export today’s footfall",
			description: "Download entrance totals for the full trading day",
			icon: Download,
			action: () => {
				if (!daily?.customer_analytics?.available) return notify("Customer counts are unavailable.");
				exportDailyFootfallCsv(daily,selection);
				notify("Exported today’s entrance totals");
			}
		}];
		const items = [...allPages.map((page) => ({
			kind: "page",
			key: page.key,
			label: page.label,
			description: page.description,
			icon: page.icon
		})), ...actions];
		if (!query.trim()) return items;
		const q = query.toLowerCase();
		return items.filter((item) => item.label.toLowerCase().includes(q) || item.description.toLowerCase().includes(q));
	}, [query, notify, daily, selection]);
	useEffect(() => {
		if (!open) return;
		setQuery("");
		setActiveIndex(0);
		const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
		document.body.style.overflow = "hidden";
		return () => {
			window.cancelAnimationFrame(frame);
			document.body.style.overflow = "";
		};
	}, [open]);
	useEffect(() => {
		setActiveIndex(0);
	}, [query]);
	if (!open) return null;
	function run(item) {
		if (item.kind === "page") {
			onNavigate(item.key);
		} else {
			item.action();
		}
		onClose();
	}
	function onInputKeyDown(event) {
		if (event.key === "Escape") {
			event.preventDefault();
			onClose();
		}
		if (event.key === "ArrowDown") {
			event.preventDefault();
			setActiveIndex((index) => results.length ? (index + 1) % results.length : 0);
		}
		if (event.key === "ArrowUp") {
			event.preventDefault();
			setActiveIndex((index) => results.length ? (index - 1 + results.length) % results.length : 0);
		}
		if (event.key === "Enter") {
			event.preventDefault();
			const item = results[activeIndex];
			if (item) run(item);
		}
	}
	return <div className="animate-fade fixed inset-0 z-[70] flex items-start justify-center bg-[#0f0e0b]/50 px-4 pt-[12vh] backdrop-blur-[3px]" onMouseDown={onClose} role="dialog" aria-modal="true" aria-label="Search and quick actions">
      <div className="animate-rise w-full max-w-[560px] overflow-hidden rounded-[16px] border border-line bg-surface shadow-[0_30px_90px_-20px_rgba(20,18,12,0.45)]" onMouseDown={(event) => event.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={16} className="shrink-0 text-muted" strokeWidth={1.8} />
          <input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={onInputKeyDown} placeholder="Search pages, reports or actions…" className="h-[54px] w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-faint" aria-label="Search" />
          <kbd className="kbd shrink-0 border-line-strong">esc</kbd>
        </div>

        <div className="max-h-[372px] overflow-y-auto p-2">
          {results.length === 0 && <div className="px-3 py-10 text-center">
              <p className="text-[12.5px] font-medium text-ink">No results for “{query}”</p>
              <p className="mt-1 text-[11px] text-muted">Try “conversion”, “camera” or “export”.</p>
            </div>}

          {results.map((item, index) => {
		const Icon = item.icon;
		const isAction = item.kind === "action";
		return <div key={`${item.kind}-${item.key}`}>
                {index === 0 && <div className="label px-2.5 pb-1.5 pt-1 text-[9px]">Pages & actions</div>}
                {isAction && index === allPages.length && <div className="label px-2.5 pb-1.5 pt-3 text-[9px]">Quick actions</div>}
                <button type="button" onClick={() => run(item)} onMouseEnter={() => setActiveIndex(index)} className={cn("flex w-full items-center gap-3 rounded-[9px] px-2.5 py-2 text-left transition-colors", activeIndex === index ? "bg-surface-2" : "hover:bg-surface-2/60")}>
                  <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border", activeIndex === index ? "border-line-strong bg-surface text-ink" : "border-line bg-surface-2 text-ink-2")}>
                    <Icon size={14} strokeWidth={1.7} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-medium text-ink">{item.label}</span>
                    <span className="block truncate text-[10.5px] text-muted">{item.description}</span>
                  </span>
                  {activeIndex === index ? <ArrowRight size={13} className="text-muted" strokeWidth={1.8} /> : <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint">
                      {isAction ? "Run" : "Open"}
                    </span>}
                </button>
              </div>;
	})}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-surface-2/60 px-4 py-2.5">
          <div className="flex items-center gap-3 text-[9px] text-muted">
            <span className="flex items-center gap-1">
              <kbd className="kbd">↑</kbd>
              <kbd className="kbd">↓</kbd>
              to navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="kbd">↵</kbd>
              to select
            </span>
          </div>
          <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint">Celkon intelligence</span>
        </div>
      </div>
    </div>;
}

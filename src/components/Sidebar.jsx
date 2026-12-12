import { ChevronRight, MoreHorizontal, X } from "lucide-react";
import { CelkonMark, Avatar } from "./ui";
import { allPages, navGroups } from "../routes/navigation";
import { store } from "../utils/data";
import { cn } from "../utils/utils";
import { useAnalytics } from "../hooks/useAnalytics";
export function Sidebar({ active, onNavigate, open, onClose }) {
	const { connection } = useAnalytics();
	const settings = allPages.find((page) => page.key === "settings");
	return <>
      <div onClick={onClose} aria-hidden="true" className={cn("fixed inset-0 z-40 bg-[#0f0e0a]/45 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden", open ? "opacity-100" : "pointer-events-none opacity-0")} />
      <aside id="app-sidebar" className={cn("fixed inset-y-0 left-0 z-50 flex w-[254px] flex-col border-r border-night-line bg-night text-[#f2ede3] transition-transform duration-300 ease-out lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full")}>
        <div className="px-5 pb-5 pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CelkonMark size={32} />
              <div>
                <div className="text-[12px] font-semibold uppercase leading-none tracking-[0.26em] text-[#faf7f0]">
                  Celkon
                </div>
                <div className="mt-[5px] font-mono text-[7.5px] uppercase leading-none tracking-[0.19em] text-[#7f7868]">
                  Store intelligence
                </div>
              </div>
            </div>
            <button type="button" onClick={onClose} aria-label="Close navigation" className="flex h-7 w-7 items-center justify-center rounded-md text-[#8b8475] transition hover:bg-white/[0.06] hover:text-white lg:hidden">
              <X size={15} strokeWidth={1.8} />
            </button>
          </div>
        </div>

        <div className="px-4">
          <div className="rounded-[11px] border border-white/[0.075] bg-white/[0.035] px-3 py-2.5">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#68a084] shadow-[0_0_0_3px_rgba(104,160,132,0.12)]" />
              <span className="text-[11.5px] font-medium text-[#eee8dc]">{store.locality}</span>
              <span className="ml-auto rounded-[3px] border border-[#4d7c64]/40 bg-[#2f5d4a]/20 px-1.5 py-[2px] font-mono text-[7.5px] uppercase tracking-[0.1em] text-[#8fbfa3]">
                —
              </span>
            </div>
            <div className="mt-1.5 pl-[14px] font-mono text-[8px] uppercase tracking-[0.12em] text-[#7c7566]">
              {store.storeCode} · {store.city}
            </div>
          </div>
        </div>

        <nav className="mt-6 flex-1 overflow-y-auto px-3 pb-4">
          {navGroups.map((group) => <div key={group.title} className="mb-6">
              <div className="px-3 pb-2 font-mono text-[7.5px] uppercase tracking-[0.19em] text-[#6e6759]">
                {group.title}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
		const Icon = item.icon;
		const isActive = item.key === active;
		return <button key={item.key} type="button" onClick={() => onNavigate(item.key)} aria-current={isActive ? "page" : undefined} className={cn("group flex w-full items-center gap-2.5 rounded-[9px] px-3 py-2 text-left text-[12.5px] transition-all", isActive ? "bg-[#f3eee3] font-medium text-[#17150f] shadow-[0_1px_0_rgba(255,255,255,0.12)]" : "text-[#a49d8e] hover:bg-white/[0.045] hover:text-[#f1ebdf]")}>
                      <Icon size={15.5} strokeWidth={isActive ? 2 : 1.65} className={cn("shrink-0 transition-colors", isActive ? "text-[#b9502c]" : "text-[#817a6c] group-hover:text-[#c3bbab]")} />
                      <span>{item.label}</span>
                      {item.key === "live" && <span className={cn("ml-auto h-1.5 w-1.5 rounded-full", connection === "connected" ? "bg-[#5d987c]" : "bg-[#817a6c]")} aria-hidden="true" />}
                      {isActive && item.key !== "live" && <ChevronRight size={12} className="ml-auto text-[#a69d8d]" strokeWidth={1.8} />}
                    </button>;
	})}
              </div>
            </div>)}

          <div className="mb-6">
            <div className="px-3 pb-2 font-mono text-[7.5px] uppercase tracking-[0.19em] text-[#6e6759]">
              Configure
            </div>
            <button type="button" onClick={() => onNavigate("settings")} aria-current={active === "settings" ? "page" : undefined} className={cn("group flex w-full items-center gap-2.5 rounded-[9px] px-3 py-2 text-left text-[12.5px] transition-all", active === "settings" ? "bg-[#f3eee3] font-medium text-[#17150f]" : "text-[#a49d8e] hover:bg-white/[0.045] hover:text-[#f1ebdf]")}>
              <settings.icon size={15.5} strokeWidth={active === "settings" ? 2 : 1.65} className={cn("shrink-0", active === "settings" ? "text-[#b9502c]" : "text-[#817a6c] group-hover:text-[#c3bbab]")} />
              <span>{settings.label}</span>
              {active === "settings" && <ChevronRight size={12} className="ml-auto text-[#a69d8d]" strokeWidth={1.8} />}
            </button>
          </div>
        </nav>

        <div className="mt-auto px-4 pb-4">
          <div className="mt-3 flex items-center gap-2.5 border-t border-white/[0.065] pt-3">
            <div className="relative">
              <Avatar initials={store.initials} tone="dark" size={30} />
              <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border-2 border-night bg-[#6ca589]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[11.5px] font-medium text-[#ece6da]">{store.manager}</div>
              <div className="mt-0.5 text-[9px] text-[#837c6d]">Store manager</div>
            </div>
            <button type="button" onClick={() => onNavigate("settings")} aria-label="Account options" className="flex h-6 w-6 items-center justify-center rounded-md text-[#7f7868] transition hover:bg-white/[0.06] hover:text-[#d8d1c3]">
              <MoreHorizontal size={14} />
            </button>
          </div>
          <div className="mt-2.5 flex items-center justify-between px-0.5 font-mono text-[7px] uppercase tracking-[0.12em] text-[#5d574b]">
            <span>Store overview</span>
            <span>Dashboard v1.8</span>
          </div>
        </div>
      </aside>
    </>;
}

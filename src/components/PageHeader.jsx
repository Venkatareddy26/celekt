import { cn } from "../utils/utils";
import { useAnalytics } from "../hooks/useAnalytics";
export function PageHeader({ title, description, eyebrow, actions, className }) {
	const { summary, daily, connection, now, isDemo } = useAnalytics();
	const observed = daily?.last_updated_at || summary?.snapshot?.observed_at;
	const asOf = observed ? new Intl.DateTimeFormat("en-IN", {
		hour: "numeric",
		minute: "2-digit",
		second: "2-digit",
		timeZone: "Asia/Kolkata"
	}).format(new Date(observed)) : "awaiting data";
	const date = new Intl.DateTimeFormat("en-IN", {
		weekday: "short",
		day: "numeric",
		month: "short",
		timeZone: "Asia/Kolkata"
	}).format(new Date(now));
	return <header className={cn("mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4", className)}>
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-2.5">
          {eyebrow ?? <>
              <span className={connection === "connected" ? "live-dot" : "h-1.5 w-1.5 rounded-full bg-faint"} />
              <span className="label text-[10px]">{isDemo ? "Demo" : daily?.period?.current === false ? "History" : "Live"} · last updated {asOf}</span>
              <span className="h-2.5 w-px bg-line-strong" />
              <span className="label text-[10px]">{date}</span>
            </>}
        </div>
        <h1 className="text-[27px] font-medium leading-[1.08] tracking-[-0.035em] text-ink">{title}</h1>
        <p className="mt-1.5 max-w-[68ch] text-[12.5px] leading-relaxed text-muted text-balance">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>;
}

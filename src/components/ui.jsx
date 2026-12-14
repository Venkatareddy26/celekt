import { useId } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn, sparkArea, sparkPath } from "../utils/utils";
/* ---------------------------------- Brand --------------------------------- */
export function CelektMark({ size = 34 }) {
	return <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#D24E26" />
      <path d="M27.5 13.5A10 10 0 1 0 28 26.5" stroke="#FFF8F1" strokeWidth="4.2" strokeLinecap="round" />
      <circle cx="29" cy="20" r="2.7" fill="#FFF8F1" />
    </svg>;
}
const toneStyles = {
	moss: "border-[#d0e0d5] bg-moss-soft text-[#2c5c47]",
	accent: "border-[#f0d4c8] bg-accent-soft text-[#ac3f1d]",
	gold: "border-[#eaddc3] bg-gold-soft text-[#8b6527]",
	neutral: "border-line bg-surface-3 text-ink-2",
	dark: "border-night-line bg-night text-[#f4f1e9]",
	outline: "border-line-strong bg-transparent text-ink-2"
};
export function Badge({ children, tone = "neutral", dot = false, className }) {
	const dotColors = {
		moss: "bg-[#4e8f70]",
		accent: "bg-accent",
		gold: "bg-[#b98a3d]",
		neutral: "bg-faint",
		dark: "bg-[#c9c2b4]",
		outline: "bg-faint"
	};
	return <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2 py-[3px] text-[10.5px] font-medium leading-none whitespace-nowrap", toneStyles[tone], className)}>
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", dotColors[tone])} />}
      {children}
    </span>;
}
export function Delta({ value, suffix = "%", good = "up", compare, className }) {
	const available = value != null;
	const flat = value == null || Math.abs(value) < .05;
	const positive = value != null && value > 0;
	const isGood = flat || (good === "up" ? positive : !positive);
	const Icon = flat ? Minus : positive ? ArrowUpRight : ArrowDownRight;
	return <span className={cn("inline-flex items-center gap-1.5 text-[11.5px]", className)}>
      <span className={cn("inline-flex items-center gap-0.5 font-medium", !available ? "text-muted" : isGood ? "text-[#2f7055]" : "text-[#b24726]")}>
        <Icon size={12} strokeWidth={2.1} />
        {value != null && value > 0 ? "+" : ""}
        {value == null ? "" : Math.abs(value) < .05 ? "0" : value.toFixed(suffix === "s" ? 0 : 1)}
        {value != null && suffix}
      </span>
      {compare && <span className="whitespace-nowrap text-muted">{compare}</span>}
    </span>;
}
/* --------------------------------- Layout --------------------------------- */
export function CardHead({ title, subtitle, right, className }) {
	return <div className={cn("flex flex-wrap items-start justify-between gap-x-4 gap-y-2", className)}>
      <div className="min-w-0">
        <h2 className="text-[13.5px] font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        {subtitle && <p className="mt-1 max-w-[60ch] text-[11.5px] leading-[1.5] text-muted">{subtitle}</p>}
      </div>
      {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
    </div>;
}
export function SectionLabel({ children, className }) {
	return <div className={cn("label", className)}>{children}</div>;
}
/* -------------------------------- Sparkline ------------------------------- */
export function Sparkline({ values, color = "#D24E26", width = 92, height = 30, filled = true, className }) {
	const id = useId().replace(/:/g, "");
	const line = sparkPath(values, width, height, 3);
	const area = sparkArea(values, width, height, 3);
	return <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none" className={cn("overflow-visible", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {filled && values.length > 0 && <path d={area} fill={`url(#spark-${id})`} />}
      {values.length > 0 && <path d={line} stroke={color} strokeWidth="1.6" strokeLinecap="round" fill="none" />}
    </svg>;
}
/* ---------------------------------- KPI ----------------------------------- */
export function KpiCard({ label, value, unit, icon, delta, deltaSuffix = "%", good = "up", compare, foot, spark = [], sparkColor = "#D24E26", className }) {
	return <div className={cn("card group relative flex flex-col justify-between overflow-hidden p-5 transition-shadow duration-300 hover:shadow-[0_2px_4px_rgba(25,24,19,0.04),0_18px_40px_-24px_rgba(25,24,19,0.25)]", className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="label">{label}</span>
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-line bg-surface-2 text-ink-2 transition-colors group-hover:border-line-strong">
          {icon}
        </span>
      </div>
      <div className="mt-5 flex items-baseline gap-1.5">
        <span className="num text-[33px] font-medium leading-none tracking-[-0.045em] text-ink">{value}</span>
        {unit && <span className="text-[12px] font-medium text-muted">{unit}</span>}
      </div>
      <div className="mt-4">
        <div className="flex items-end justify-between gap-3">
          {(delta != null || compare) && <Delta value={delta} suffix={deltaSuffix} good={good} compare={compare} />}
          <Sparkline values={spark} color={sparkColor} className="shrink-0" />
        </div>
        <p className="mt-2 text-[10.5px] leading-snug text-faint">{foot}</p>
      </div>
    </div>;
}
/* ---------------------------------- Misc ---------------------------------- */
export function LiveTag({ label = "Live", dark = false }) {
	return <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2 py-[3px] text-[10px] font-medium uppercase tracking-[0.08em]", dark ? "border-white/12 bg-white/[0.06] text-[#ece7dc]" : "border-[#d6e4da] bg-[#eff6f1] text-[#34674f]")}>
      <span className="live-dot" />
      {label}
    </span>;
}
export function Ring({ value, size = 92, stroke = 8, color = "#2F5D4A", track = "#EEE9DF", children }) {
	const radius = (size - stroke) / 2;
	const circumference = 2 * Math.PI * radius;
	const offset = circumference - Math.min(value, 100) / 100 * circumference;
	return <div className="relative inline-flex items-center justify-center" style={{
		width: size,
		height: size
	}}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} style={{ transition: "stroke-dashoffset 900ms cubic-bezier(0.22, 0.8, 0.3, 1)" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>;
}
export function Avatar({ initials, tone = "sand", size = 28 }) {
	const tones = {
		sand: "bg-[#f3ecdf] text-[#7b6849] border-[#e9ddc9]",
		green: "bg-[#eaf1ec] text-[#3e6c56] border-[#d5e4da]",
		orange: "bg-[#f9e9e2] text-[#b04825] border-[#f0d6ca]",
		dark: "bg-[#24211a] text-[#efeade] border-[#383327]"
	};
	return <span className={cn("inline-flex items-center justify-center rounded-full border font-medium tracking-wide", tones[tone])} style={{
		width: size,
		height: size,
		fontSize: size * .36
	}}>
      {initials}
    </span>;
}
export function MiniStat({ label, value, sub, className }) {
	return <div className={cn("min-w-0", className)}>
      <div className="label mb-1.5 text-[9.5px]">{label}</div>
      <div className="num text-[18px] font-medium leading-none tracking-[-0.03em] text-ink">{value}</div>
      {sub && <div className="mt-1.5 text-[10.5px] leading-tight text-muted">{sub}</div>}
    </div>;
}

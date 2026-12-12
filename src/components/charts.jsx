import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useId } from "react";
export const chartColors = {
	accent: "#D24E26",
	moss: "#2F5D4A",
	gold: "#B98A3D",
	muted: "#B5AD9F",
	faint: "#E9E3D8",
	ink: "#191813"
};
function TipShell({ title, children }) {
	return <div className="min-w-[150px] rounded-[12px] border border-line bg-surface/98 p-3 shadow-float backdrop-blur">
      {title && <div className="mb-2 flex items-center justify-between gap-4 border-b border-line pb-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.09em] text-muted">{title}</span>
        </div>}
      <div className="space-y-1.5">{children}</div>
    </div>;
}
function TipRow({ color, label, value }) {
	return <div className="flex items-center justify-between gap-6 text-[11.5px]">
      <span className="flex items-center gap-2 text-ink-2">
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
        {label}
      </span>
      <span className="num font-medium text-ink">{value}</span>
    </div>;
}
function FootfallTip({ active, payload, label }) {
	if (!active || !payload?.length) return null;
	const get = (key) => payload.find((item) => item.dataKey === key)?.value;
	return <TipShell title={label}>
      <TipRow color={chartColors.accent} label="Group IN" value={get("visitsIn") ?? "Unavailable"} />
      <TipRow color={chartColors.moss} label="Group OUT" value={get("visitsOut") ?? "Unavailable"} />
      <div className="mt-2 border-t border-line pt-2">
        <TipRow color={chartColors.gold} label="Live occupancy" value={get("occupancy") ?? "Unavailable"} />
      </div>
    </TipShell>;
}
export function FootfallChart({ data, height = 276 }) {
	const id = useId().replace(/:/g, "");
	return <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{
		top: 8,
		right: 6,
		left: -20,
		bottom: 0
	}}>
        <defs>
          <linearGradient id={`foot-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={chartColors.accent} stopOpacity={.19} />
            <stop offset="70%" stopColor={chartColors.accent} stopOpacity={.03} />
            <stop offset="100%" stopColor={chartColors.accent} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={chartColors.faint} strokeWidth={1} />
        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{
		fontSize: 10,
		fill: "#9b9487"
	}} dy={10} interval={1} />
        <YAxis axisLine={false} tickLine={false} tick={{
		fontSize: 10,
		fill: "#9b9487"
	}} width={42} domain={[0, "auto"]} allowDecimals={false} />
        <Tooltip content={<FootfallTip />} cursor={{
		stroke: "#D8D1C4",
		strokeDasharray: "3 4"
	}} />
        <Area type="monotone" dataKey="visitsIn" stroke={chartColors.accent} strokeWidth={2.2} fill={`url(#foot-${id})`} activeDot={{
		r: 4,
		strokeWidth: 2,
		stroke: "#fff",
		fill: chartColors.accent
	}} dot={false} name="Group IN" />
        <Line type="monotone" dataKey="visitsOut" stroke={chartColors.moss} strokeWidth={1.7} dot={false} activeDot={{
		r: 3.5,
		strokeWidth: 1.5,
		stroke: "#fff",
		fill: chartColors.moss
	}} name="Group OUT" />
      </ComposedChart>
    </ResponsiveContainer>;
}
/* ---------------------------------- Donut --------------------------------- */
export function GenderDonut({ male, female, unknown, size = 172, thickness = 22 }) {
	const total = male == null || female == null || unknown == null ? null : male + female + unknown;
	const cx = size / 2;
	const cy = size / 2;
	const radius = (size - thickness) / 2;
	const circumference = 2 * Math.PI * radius;
	const segments = [
		{
			value: male,
			color: chartColors.moss,
			label: "Male"
		},
		{
			value: female,
			color: chartColors.accent,
			label: "Female"
		},
		{
			value: unknown,
			color: "#DED7CA",
			label: "Unknown"
		}
	];
	let offset = 0;
	return <div className="relative inline-flex items-center justify-center" style={{
		width: size,
		height: size
	}}>
      <svg width={size} height={size} className="-rotate-90" role="img" aria-label="Gender distribution">
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke={chartColors.faint} strokeWidth={thickness} />
        {segments.map((segment) => {
		const pct = total ? (segment.value ?? 0) / total : 0;
		const length = Math.max(circumference * pct - 3.5, 0);
		const dashOffset = -offset;
		offset += circumference * pct;
		return <circle key={segment.label} cx={cx} cy={cy} r={radius} fill="none" stroke={segment.color} strokeWidth={thickness} strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={dashOffset} strokeLinecap="butt" />;
	})}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="num text-[26px] font-medium leading-none tracking-[-0.04em]">{total ?? "—"}</span>
        <span className="mt-1.5 text-[9.5px] uppercase tracking-[0.08em] text-muted">Customers</span>
      </div>
    </div>;
}

export function cn(...classes) {
	return classes.filter(Boolean).join(" ");
}
export function formatNumber(value) {
	return new Intl.NumberFormat("en-IN").format(value);
}
export function formatPercent(value, digits = 1) {
	return `${value.toFixed(digits)}%`;
}
export function formatDuration(seconds) {
	const mins = Math.floor(seconds / 60);
	const secs = Math.round(seconds % 60);
	if (mins >= 60) {
		const hrs = Math.floor(mins / 60);
		const rem = mins % 60;
		return `${hrs}h ${rem.toString().padStart(2, "0")}m`;
	}
	return `${mins}m ${secs.toString().padStart(2, "0")}s`;
}
export function csvEscape(value) {
	if (value === null) return "";
	// Uploaded source/period text must not become an executable spreadsheet formula.
	const text = typeof value === "string" && /^[\s]*[=+@-]/.test(value) ? `'${value}` : String(value);
	if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, "\"\"")}"`;
	return text;
}
export function downloadCsv(filename, headers, rows) {
	const content = [headers, ...rows].map((row) => row.map(csvEscape).join(",")).join("\r\n");
	const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	URL.revokeObjectURL(url);
}
/** Builds a smooth SVG path from a numeric series. */
export function sparkPath(values, width, height, padding = 2) {
	if (!values.length) return "";
	const min = Math.min(...values);
	const max = Math.max(...values);
	const span = max - min || 1;
	const stepX = (width - padding * 2) / Math.max(values.length - 1, 1);
	const points = values.map((value, index) => ({
		x: padding + index * stepX,
		y: padding + (1 - (value - min) / span) * (height - padding * 2)
	}));
	let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
	for (let i = 0; i < points.length - 1; i++) {
		const current = points[i];
		const next = points[i + 1];
		const midX = (current.x + next.x) / 2;
		d += ` C ${midX.toFixed(2)} ${current.y.toFixed(2)}, ${midX.toFixed(2)} ${next.y.toFixed(2)}, ${next.x.toFixed(2)} ${next.y.toFixed(2)}`;
	}
	return d;
}
export function sparkArea(values, width, height, padding = 2) {
	const line = sparkPath(values, width, height, padding);
	return `${line} L ${width - padding} ${height} L ${padding} ${height} Z`;
}
export function clamp(value, min, max) {
	return Math.min(Math.max(value, min), max);
}

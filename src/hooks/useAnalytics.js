import { createContext, useContext } from "react";
export const AnalyticsContext = createContext(null);
export function useAnalytics() {
	const value = useContext(AnalyticsContext);
	if (!value) throw new Error("AnalyticsProvider is required");
	return value;
}
export const displayCount = (value) => value == null ? "Unavailable" : value.toLocaleString("en-IN");
export const displayRate = (value) => value == null ? "Unavailable" : `${value.toFixed(1)}%`;
export const displayTime = (value) => value ? new Intl.DateTimeFormat("en-IN", {
	dateStyle: "medium",
	timeStyle: "medium",
	timeZone: "Asia/Kolkata"
}).format(new Date(value)) + " IST" : "Unavailable";

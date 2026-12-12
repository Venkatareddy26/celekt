import { Camera, FileText, Footprints, LayoutDashboard, Percent, Settings, Users } from "lucide-react";
export const navGroups = [{
	title: "Workspace",
	items: [
		{
			key: "overview",
			label: "Overview",
			icon: LayoutDashboard,
			description: "Today’s trading at a glance"
		},
		{
			key: "live",
			label: "Live store",
			icon: Camera,
			description: "Live entrance and customer activity"
		},
		{
			key: "footfall",
			label: "Footfall",
			icon: Footprints,
			description: "Group counts, individual entries, exits and occupancy"
		}
	]
}, {
	title: "Performance",
	items: [
		{
			key: "conversion",
			label: "Group performance",
			icon: Percent,
			description: "Group conversion, stay and bounce"
		},
		{
			key: "customers",
			label: "Customers",
			icon: Users,
			description: "Groups, dwell and demographics"
		},
		{
			key: "reports",
			label: "Reports",
			icon: FileText,
			description: "Daily customer activity and store timings"
		}
	]
}];
export const settingsItem = {
	key: "settings",
	label: "Settings",
	icon: Settings,
	description: "Store timings, customer exclusion and account security"
};
export const allPages = [...navGroups.flatMap((group) => group.items), settingsItem];
export function pageFromHash(hash) {
	const clean = hash.replace(/^#\/?/, "");
	return allPages.find((page) => page.key === clean)?.key ?? "overview";
}

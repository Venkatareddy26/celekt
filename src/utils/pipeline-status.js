export function pipelineStatus(connection, summary, now, historyError,daily,dailyError) {
	if(connection==='demo')return {label:'Demo data',notices:[]};
	const snapshot = summary?.snapshot;
	const notices = [];
	let label;
	if (connection !== "connected") {
		label = connection === "connecting" ? "Connecting to live updates" : "Reconnecting to live updates";
		notices.push({
			id: "connection",
			title: label,
			severity: connection === "connecting" ? "info" : "warning",
			detail: snapshot || daily ? "Showing the last available visitor counts. The dashboard reconnects automatically." : "Visitor counts will appear when the connection recovers."
		});
	} else if (daily?.count_source==='confirmed_events') {
		label = daily.waiting_for_events ? 'Waiting for confirmed customer events' : 'Customer activity up to date';
		if(daily.waiting_for_events)notices.push({id:'events-waiting',title:label,severity:'info',detail:'The entrance sender must report confirmed entry, exit and group events. Existing aggregate snapshots remain stored separately.'});
		if(daily.camera_status?.status==='offline')notices.push({id:'camera-offline',title:'Camera offline',severity:'warning',detail:'The camera heartbeat is unavailable. Saved counts and pending customer visits remain intact.'});
	} else if (daily?.count_source==='device') {
		label=daily.period.status==='before_open'?'Waiting for store opening':daily.period.status==='closed'?'Trading day complete':'Entrance activity connected';
	} else if (!snapshot) {
		label = "Waiting for entrance counts";
		notices.push({
			id: "waiting",
			title: label,
			severity: "info",
			detail: "Visitor counts have not arrived for this entrance yet."
		});
	} else if (snapshot.status !== "running") {
		label = snapshot.status==='partial'?'Counting interrupted':'Counting period complete';
		if (snapshot.status === "partial") notices.push({
			id: "partial",
			title: "Counting was interrupted",
			severity: "warning",
			detail: "Previously recorded visitor counts are still available. Please ask your support team to check the entrance connection."
		});
	} else if (summary?.received_at && now - Date.parse(summary.received_at) > 6e4) {
		label = "Visitor counts delayed";
		notices.push({
			id: "overdue",
			title: "Visitor counts have not updated for over a minute",
			severity: "warning",
			detail: "The dashboard is connected, but the latest visitor counts have not arrived. The live video may still be available."
		});
	} else {
		label = "Visitor counts up to date";
	}
	if(dailyError||daily?.available===false)notices.push({id:'daily',title:'Daily visitor totals need attention',severity:'warning',detail:dailyError||'Some entrance records need review. Please contact your support team.'});
	if (daily?.customer_analytics && !daily.customer_analytics.available) notices.push({id:'customer-counts',title:'Customer counts awaiting confirmation',severity:'info',detail:daily.customer_analytics.message || 'The sender must exclude employees and guards from customer counts.'});
	if (daily?.store_timings?.late_opening_minutes > 0) notices.push({id:'late-opening',title:'Store opened late',severity:'warning',detail:`Opened ${daily.store_timings.late_opening_minutes.toLocaleString('en-IN',{maximumFractionDigits:1})} minutes after the scheduled opening.`});
	if (daily?.store_timings?.early_closing_minutes > 0) notices.push({id:'early-closing',title:'Store closed early',severity:'warning',detail:`Closed ${daily.store_timings.early_closing_minutes.toLocaleString('en-IN',{maximumFractionDigits:1})} minutes before the scheduled closing.`});
	if (historyError) notices.push({
		id: "history",
		title: "Visitor history unavailable",
		detail: historyError,
		severity: "warning"
	});
	return {
		label,
		notices
	};
}

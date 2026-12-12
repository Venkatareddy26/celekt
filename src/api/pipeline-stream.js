import { io } from "socket.io-client";
/** Socket.IO owns transport/reconnection; every connection resyncs from MySQL. */
export function connectPipelineStream(url, callbacks, options = {}) {
	const createSocket = options.socketFactory ?? io;
	const minimum = options.minDelayMs ?? 500;
	const maximum = options.maxDelayMs ?? 3e4;
	const socket = createSocket(url, {
		path: "/api/v1/dashboard/socket.io",
		autoConnect: false,
		forceNew: true,
		auth: (done) => {
			done({
				source_kind: options.sourceKind ?? "live",
				...options.cameraId ? { camera_id: options.cameraId } : {}
			});
		},
		transports: ["websocket", "polling"],
		tryAllTransports: true,
		reconnection: true,
		reconnectionDelay: minimum,
		reconnectionDelayMax: maximum,
		timeout: 5e3
	});
	let disposed = false;
	let attempt = 0;
	let retry;
	function report(state) {
		if (!disposed) callbacks.onConnection(state);
	}
	// Retry denied namespace connections too, so fixed proxy credentials can recover.
	function retryDenied() {
		clearTimeout(retry);
		retry = setTimeout(() => {
			if (!disposed) socket.connect();
		}, Math.min(maximum, minimum * 2 ** Math.min(attempt++, 8)));
	}
	socket.on("connect", () => {
		attempt = 0;
		clearTimeout(retry);
		report("connected");
		callbacks.onActivity();
	});
	socket.on("summary", (data) => {
		if (!disposed && typeof data?.waiting_for_pipeline === "boolean") {
			callbacks.onSummary(data);
			callbacks.onActivity();
		}
	});
	socket.on("cameras", (data) => {
		if (!disposed && Array.isArray(data?.camera_ids)) callbacks.onCameras?.(data);
	});
	socket.on("heartbeat", () => {
		if (!disposed) callbacks.onActivity();
	});
	socket.on("disconnect", (reason) => {
		report("reconnecting");
		if (!disposed && reason === "io server disconnect") retryDenied();
	});
	socket.on("connect_error", (error) => {
		report("reconnecting");
		if (!disposed && error.message === "Unauthorized") window.dispatchEvent(new Event("celkon:unauthorized"));
		if (!disposed && !socket.active) retryDenied();
	});
	const reconnecting = () => report("reconnecting");
	socket.io.on("reconnect_attempt", reconnecting);
	report("connecting");
	socket.connect();
	return () => {
		disposed = true;
		clearTimeout(retry);
		socket.removeAllListeners();
		socket.io.off("reconnect_attempt", reconnecting);
		socket.disconnect();
	};
}

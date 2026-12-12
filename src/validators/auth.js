export function validateSession(value) {
	const result = value;
	if (!result || typeof result.authenticated !== "boolean" || result.authenticated && (!result.user || typeof result.user.username !== "string" || typeof result.user.store_id !== "string" || typeof result.csrf_token !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(result.csrf_token) || result.authentication!=='cookie' || Object.hasOwn(result,'access_token'))) {
		throw new Error("Unexpected login service response. Check that the frontend and backend versions match.");
	}
	if(result.authenticated&&(!Number.isFinite(Date.parse(result.expires_at))||!Number.isFinite(Date.parse(result.idle_expires_at))||!Number.isSafeInteger(result.idle_timeout_seconds)||result.idle_timeout_seconds<1))throw new Error('Unexpected session timeout configuration. Deploy matching frontend and backend versions.');
	return result;
}

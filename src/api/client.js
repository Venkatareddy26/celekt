let csrfToken = null;
let sessionRevision = 0;
let sessionChanges=Promise.resolve();
let sessionChangeCount=0;
export function isSessionChanging(){return sessionChangeCount>0}
export function clearSessionCredentials() {
	csrfToken=null;
	sessionRevision++;
}
export class ApiError extends Error {
	status;
	retryAfter;
	constructor(message, status, retryAfter) {
		super(message);
		this.name = "ApiError";
		this.status = status;
		this.retryAfter = retryAfter;
	}
}
export async function apiRequest(path, options = {}, notifyUnauthorized = true) {
	const changesSession=typeof path==='string'&&['/api/v1/auth/login','/api/v1/auth/logout','/api/v1/auth/logout-all','/api/v1/auth/password'].includes(path.split('?')[0]);
	if(!changesSession)return request(path,options,notifyUnauthorized);
	const previous=sessionChanges;
	let release;
	sessionChangeCount++;
	sessionChanges=new Promise(resolve=>{release=resolve});
	await previous;
	try{return await request(path,options,notifyUnauthorized)}finally{sessionChangeCount--;release()}
}
async function request(path, options, notifyUnauthorized) {
	if (typeof path!=='string'||!path.startsWith('/api/v1/')||path.includes('\\'))throw new Error('Only dashboard API paths are allowed.');
	const target=new URL(path,window.location.origin);
	if(target.origin!==window.location.origin||!target.pathname.startsWith('/api/v1/')||target.hash)throw new Error('Only dashboard API paths are allowed.');
	const headers = new Headers(options.headers);
	const changesSession=['/api/v1/auth/login','/api/v1/auth/logout','/api/v1/auth/logout-all','/api/v1/auth/password'].includes(path);
	const revision = changesSession ? ++sessionRevision : sessionRevision;
	headers.delete("Authorization");
	headers.set("Accept", "application/json");
	if (options.method && !["GET", "HEAD"].includes(options.method.toUpperCase())) {
		headers.set("X-Celkon-Request", "dashboard");
		if (csrfToken) headers.set("X-CSRF-Token", csrfToken);
	}
	if (options.body) headers.set("Content-Type", "application/json");
	const timeout = AbortSignal.timeout(15e3);
	const response = await fetch(path, {
		...options,
		headers,
		credentials: "same-origin",
		cache: "no-store",
		redirect: "error",
		signal: options.signal ? AbortSignal.any([options.signal, timeout]) : timeout
	});
	if (!response.headers.get("content-type")?.includes("application/json")) throw new ApiError("The API returned an unexpected response. Check the server connection.", response.status);
	const data = await response.json();
	if (response.status === 401 && revision === sessionRevision && path !== "/api/v1/auth/login") {
		clearSessionCredentials();
		if (notifyUnauthorized) window.dispatchEvent(new Event("celkon:unauthorized"));
	}
	if (!response.ok) throw new ApiError(typeof data?.error === "string" ? data.error : "The request failed. Try again.", response.status, Number(response.headers.get("retry-after")) || undefined);
	if (revision === sessionRevision) {
		if (data?.authenticated === false) {
			clearSessionCredentials();
		} else if (data?.authenticated === true) {
			if (typeof data.csrf_token === "string" && /^[a-zA-Z0-9_-]{43}$/.test(data.csrf_token)) csrfToken = data.csrf_token;

			if(data.authentication!=='cookie'||Object.hasOwn(data,'access_token')){
				clearSessionCredentials();
				throw new ApiError('Browser login must use a secure cookie. Deploy matching frontend and backend versions.',502);
			}
		}
	}
	return data;
}

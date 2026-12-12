import { apiRequest } from "./client";
import { validateSession } from "../validators/auth";
export async function getSession() {
	return validateSession(await apiRequest("/api/v1/auth/session", {}, false));
}
export async function signIn(username, password) {
	return validateSession(await apiRequest("/api/v1/auth/login", {
		method: "POST",
		body: JSON.stringify({
			username,
			password,
			client_type:'browser'
		})
	}, false));
}
export async function signOut() {
	await apiRequest("/api/v1/auth/logout", { method: "POST" });
}
export async function reportActivity() {
	return validateSession(await apiRequest('/api/v1/auth/activity',{method:'POST',body:'{}'}));
}
export async function signOutAll() {
	return apiRequest('/api/v1/auth/logout-all',{method:'POST',body:'{}'});
}
export async function changePassword(currentPassword,newPassword) {
	return apiRequest('/api/v1/auth/password',{method:'POST',body:JSON.stringify({current_password:currentPassword,new_password:newPassword})});
}

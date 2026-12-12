import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), "CELKON_");
	const target = process.env.CELKON_API_TARGET || env.CELKON_API_TARGET || "http://127.0.0.1:3009";
	const port = Number(process.env.CELKON_FRONTEND_PORT || env.CELKON_FRONTEND_PORT || 3001);
	const headers = {
		"X-Content-Type-Options": "nosniff",
		"X-Frame-Options": "DENY",
		"Referrer-Policy": "no-referrer",
		"Permissions-Policy": "camera=(), microphone=(), geolocation=()"
	};
	const proxy = {
		target,
		ws: true
	};
	const removedRecordings = server => { server.middlewares.use((request,response,next)=>{ if(/^\/evidence(?:\/|$)/.test((request.url||'').split('?')[0])){response.writeHead(410,{'Cache-Control':'no-store'});response.end('Recorded demos have been removed. Use the live camera.');return} next() }) }

	return {
		plugins: [
			react(),
			tailwindcss(),
			{
				name: "removed-recorded-demos",
				configureServer: removedRecordings,
				configurePreviewServer: removedRecordings
			}
		],
		server: {
			port,
			strictPort: true,
			headers,
			allowedHosts: ["cstore.el91.com"],
			fs: { deny: [
				".env",
				".env.*",
				"*.{crt,pem}",
				"**/.git/**",
				"**/.local/**",
				"**/*.key",
				"**/*.sqlite",
				"**/*.sqlite-*"
			] },
			proxy: {
				"/api/v1/auth": proxy,
				"/api/v1/dashboard": proxy,
				"/api/v1/ingest": proxy,
                "/api/v1/cameras": proxy
			}
		},
		preview: {
			port,
			strictPort: true,
			headers: {
				...headers,
				"Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; media-src 'self' blob:; worker-src 'self' blob:; connect-src 'self' wss://cstore.el91.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'"
			},
			allowedHosts: ["cstore.el91.com"],
			proxy: {
				"/api/v1/auth": proxy,
				"/api/v1/dashboard": proxy,
				"/api/v1/ingest": proxy,
                "/api/v1/cameras": proxy
			}
		}
	};
});

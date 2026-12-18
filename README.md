# Celekt UAT-connected frontend

React + Vite frontend connected to the existing Node.js/MySQL UAT service at https://cstore.el91.com. Demo login and all generated analytics are removed.

## Run locally
Use Node.js 24 LTS.
```
npm ci
npm test
npm run dev
```
Open http://127.0.0.1:5007 and sign in using an existing UAT username/password. Login is verified on UAT; no credentials or database data are embedded in this project.

## Vercel
Import the repository root as Vite. Build: `npm run build`. Output: `dist`. The included api/uat.js function proxies only existing authentication, dashboard read and video routes. vercel.json preserves the browser-facing /api/v1 paths. Optional server-only UAT_API_ORIGIN defaults to https://cstore.el91.com. Never prefix server secrets with VITE_.

The browser uses same-origin HttpOnly session cookies. The proxy validates the incoming Origin/Fetch Metadata, then sends the UAT origin and original CSRF header upstream. No CORS weakening, API token in browser storage, embedded admin password, API route changes or backend changes are required.

## UAT frontend deployment
Preserve the current backend service, MySQL records and backend .env. Serve dist through the existing frontend service on port 5007. Keep the existing reverse proxy /api/ route to backend 127.0.0.1:3009. If using Vite preview:
```
npm ci
npm run build
npm run preview -- --port 5007
```
Both local Vite and preview provide the same proxy for /api/v1. A plain static host needs the existing /api/ reverse proxy or the Vercel function.

## Existing endpoints used
POST /api/v1/auth/login (client_type=browser, username, password)
GET /api/v1/auth/session
POST /api/v1/auth/activity
POST /api/v1/auth/logout
GET /api/v1/dashboard/daily?camera_id=CAM-01&date=YYYY-MM-DD
GET /api/v1/dashboard/summary?camera_id=CAM-01&source_kind=live
GET /api/v1/dashboard/cameras?source_kind=live
GET /api/v1/dashboard/camera-source?camera_id=CAM-01
GET /api/v1/cameras/CAM-01/stream/index.m3u8 (and its segments)

The AI team's POST /api/v1/ingest endpoint stays on UAT and is not exposed by this read-oriented frontend proxy.

## Data shown
Group IN/OUT and individual Walk-IN/OUT use saved daily responses. Date ranges sum daily crossings; occupancy uses the last date's backend estimate, never the sum of daily occupancy. The existing API's trading-hour and reset semantics are preserved. Today polls every two seconds. Historical ranges poll every fifteen seconds, with requests capped to four concurrent dates.

Stay/bounce and supplied gender are shown only for the latest snapshot on a matching single selected date, labelled as session values. The current API cannot provide daily/date-range outcome or demographic totals. Historical counts remain available through the date-based daily endpoint. Unavailable measurements are not filled with demo data.

Conversion, average visit duration, floor heatmap/zone positions, actual store opening/closing and age/child analytics are unavailable because this UAT API does not supply them. Store schedule comes from the backend. Staff inclusion is reported as supplied by UAT.

Camera playback uses the existing authenticated UAT FFmpeg/HLS relay. No RTSP credentials are embedded. Physical camera reachability and FFmpeg must be working on UAT. Frontend video playback does not perform AI tracking or create crossings.

## Verification
npm test checks API data mapping, missing metrics, IST boundaries, origin protection, route allowlists, cookie forwarding, URL-credential rejection and invalid requests.
Production build passed. Existing UAT browser login, daily/summary/camera discovery responses were checked successfully; the verification session was logged out. No analytics writes or database migrations were performed.

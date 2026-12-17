# Celekt Store Analytics (React + Vite)

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

## Structure
| File | Purpose |
|---|---|
| `src/main.jsx` | Entry point; shows `Login` or `App` depending on the saved session |
| `src/App.jsx` | Dashboard page: filters, KPI cards and all sections |
| `src/Login.jsx`, `src/auth.js` | Login screen and session helpers. Replace `signIn()` with your API and set `DEMO_MODE=false` |
| `src/LiveCamera.jsx` | Live CCTV panel (demo feed, HLS/MJPEG/MP4, overlays). Set `CAMERA_URL` in `config.js` |
| `src/Floor.jsx`, `src/Heat.jsx` | Store-floor heatmap and weekday-by-hour heatmap |
| `src/charts.jsx`, `src/ui.jsx` | Chart components and shared UI (tooltip context, animated numbers, cards) |
| `src/Timing.jsx`, `src/Report.jsx` | Opening/closing times and the report table |
| `src/data.js`, `src/utils.js`, `src/config.js` | Sample data generator, helpers, constants |
| `src/styles.css` | Celekt theme and animations |

The data in `src/data.js` is generated sample data. Replace `dayData()` and `agg()` with calls to your SQLite-backed API.
RTSP cannot play in a browser; restream it to HLS (go2rtc or MediaMTX) and paste the `.m3u8` URL.

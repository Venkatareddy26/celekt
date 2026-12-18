

export const CAMERA_URL=import.meta.env.VITE_CAMERA_URL||''; // browser-safe HTTPS HLS URL only; RTSP credentials belong on the relay server
export const OPEN_H=10,NH=11,OFF_OPEN=600,OFF_CLOSE=1260;
export const RED=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const STORES=[{n:'Celekt 01 · Main Road',f:1},{n:'Celekt 02 · City Mall',f:1.35},{n:'Celekt 03 · Station Road',f:.78}];

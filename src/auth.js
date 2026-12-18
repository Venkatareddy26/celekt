

/* ---------- auth ---------- */
export const DEMO_MODE=true; // set to false once signIn() below talks to your real auth service
export async function signIn(email,password){
  // Replace this body with your backend call, for example:
  // const r=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
  // if(!r.ok)throw new Error('Incorrect email or password.');
  // return await r.json(); // {name,email,role}
  await new Promise(r=>setTimeout(r,800));
  if(!DEMO_MODE)throw new Error('Authentication service is not connected.');
  const nm=email.split('@')[0].replace(/[._-]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
  return{name:nm,email,role:'Store manager'};
}
export const SKEY='celekt.session';
export function loadSession(){try{return JSON.parse(sessionStorage.getItem(SKEY)||localStorage.getItem(SKEY)||'null')}catch{return null}}
export function saveSession(u,remember){try{(remember?localStorage:sessionStorage).setItem(SKEY,JSON.stringify(u))}catch{}}
export function clearSession(){try{sessionStorage.removeItem(SKEY);localStorage.removeItem(SKEY)}catch{}}
if(!document.documentElement.dataset.theme)document.documentElement.dataset.theme=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';

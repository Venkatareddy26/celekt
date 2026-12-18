import {demoUser} from './access';
/* Presentation accounts only; live authentication must return server-verified role and store grants. */
export const DEMO_MODE=true;
export async function signIn(email,password){
  await new Promise(resolve=>setTimeout(resolve,400));
  if(!DEMO_MODE)throw new Error('Authentication service is not connected.');
  const user=demoUser(email);
  if(!user||password!=='Demo123')throw new Error('Use one of the demo accounts with password Demo123.');
  return user;
}
export const SKEY='celekt.session';
export function loadSession(){try{
  const saved=JSON.parse(sessionStorage.getItem(SKEY)||localStorage.getItem(SKEY)||'null');
  // Rebuild the demo grants from the account. Do not trust roles edited in browser storage.
  return DEMO_MODE&&saved?demoUser(saved.email):null;
}catch{return null}}
export function saveSession(user,remember){try{
  clearSession();(remember?localStorage:sessionStorage).setItem(SKEY,JSON.stringify({email:user.email}));
}catch{}}
export function clearSession(){try{sessionStorage.removeItem(SKEY);localStorage.removeItem(SKEY)}catch{}}
if(!document.documentElement.dataset.theme)document.documentElement.dataset.theme=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';

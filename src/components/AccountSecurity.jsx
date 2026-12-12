import {useState} from 'react'
import {useAuth} from '../hooks/useAuth'
export function AccountSecurity() {
 const {user,sessionInfo,signOutAll,changePassword}=useAuth()
 const [current,setCurrent]=useState(''),[next,setNext]=useState(''),[confirmation,setConfirmation]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('')
 if(!user)return null
 async function update(event){
  event.preventDefault();if(busy)return
  if(next!==confirmation){setError('New passwords do not match.');return}
  setBusy(true);setError('')
  try{await changePassword(current,next)}catch(failure){setError(failure.message||'Password change failed.');setCurrent('');setNext('');setConfirmation('')}finally{setBusy(false)}
 }
 async function revoke(){
  if(busy)return;setBusy(true);setError('')
  try{await signOutAll()}catch(failure){setError(failure.message||'Could not revoke sessions. Try again.')}finally{setBusy(false)}
 }
 return <section className="card mb-4 p-5" aria-labelledby="account-security"><h2 id="account-security" className="text-base font-semibold">Account security</h2><p className="mt-3 text-sm text-muted">Automatic sign-out after {Math.round((sessionInfo?.idle_timeout_seconds||1800)/60)} minutes without activity. Every login expires after {Math.round((sessionInfo?.absolute_timeout_seconds||28800)/3600)} hours, including active sessions.</p><p className="mt-2 text-xs text-muted">Background count updates and camera playback do not extend the inactivity timeout.</p>
 <form className="mt-5 grid max-w-xl gap-4" onSubmit={update}>
 {[['current-password','Current password',current,setCurrent,'current-password'],['new-password','New password',next,setNext,'new-password'],['confirm-password','Confirm new password',confirmation,setConfirmation,'new-password']].map(([id,label,value,setValue,autoComplete])=><label className="block text-sm" key={id}>{label}<input id={id} name={id} className="input mt-2 w-full" type="password" autoComplete={autoComplete} required maxLength={256} minLength={id==='current-password'?1:15} value={value} onChange={event=>setValue(event.target.value)} disabled={busy}/></label>)}
 <p className="text-xs text-muted">Use a unique password with at least 15 characters. Changing it signs out every session, including API clients.</p>
 {error&&<p role="alert" className="text-sm text-accent">{error}</p>}
 <div className="flex flex-wrap gap-3"><button type="submit" className="btn btn-primary" disabled={busy}>{busy?'Please wait…':'Change password'}</button><button type="button" className="btn" disabled={busy} onClick={revoke}>Sign out all sessions</button></div>
 </form></section>
}

import { useEffect, useRef, useState } from 'react';
import { AuthContext } from '../hooks/useAuth';
import { getSession,reportActivity,signOut as endSession,signOutAll as endAllSessions,changePassword as updatePassword } from '../api/auth';
import { clearSessionCredentials,isSessionChanging } from '../api/client';
const authEventKey='celkon-dashboard-auth-event';
const logoutMarker='celkon-dashboard-signed-out';
export function AuthGate({children}) {
  const [user,setUser]=useState(null),[sessionInfo,setSessionInfo]=useState(null),[,setChecking]=useState(true),[error,setError]=useState('');
  const revision=useRef(0),lastReport=useRef(0),signedOut=useRef(false);
  function logoutRemembered(){try{return signedOut.current||localStorage.getItem(logoutMarker)==='true'}catch{return signedOut.current}}
  function rememberLogout(){signedOut.current=true;try{localStorage.setItem(logoutMarker,'true')}catch{}}
  function clearLogin(message='') {
    revision.current++;
    if(!isSessionChanging())clearSessionCredentials();setUser(null);setSessionInfo(null);setError(message);
  }
  function broadcastLogout() {
    try{localStorage.setItem(authEventKey,JSON.stringify({type:'logout',at:Date.now(),id:crypto.randomUUID()}))}catch{}
  }
  useEffect(()=>{
    let active=true,retryingLogout=false;
    async function check() {
      if(isSessionChanging()){setChecking(false);return}
      const requestRevision=++revision.current;
      if(logoutRemembered()){
        setUser(null);setSessionInfo(null);setChecking(false);
        if(retryingLogout)return;
        retryingLogout=true;
        try{
          const body=await getSession();
          if(active&&requestRevision===revision.current&&logoutRemembered()&&!isSessionChanging()&&body.authenticated)await endSession();
        }catch{/* Keep the dashboard signed out and retry server revocation when connected. */}
        finally{retryingLogout=false;if(active&&requestRevision===revision.current&&!isSessionChanging())clearSessionCredentials()}
        return;
      }
      try {
        const body=await getSession();
        if(active&&requestRevision===revision.current){setUser(body.authenticated?body.user:null);setSessionInfo(body.authenticated?body:null);setError('')}
      }catch(failure){if(active&&requestRevision===revision.current)setError(failure instanceof Error?failure.message:'Cannot connect to login service.')}
      finally{if(active&&requestRevision===revision.current)setChecking(false)}
    }
    const expired=()=>{revision.current++;clearSessionCredentials();setUser(null);setSessionInfo(null);setError('Your session expired. Sign in again.')};
    const storage=event=>{if(event.key===authEventKey&&event.newValue){rememberLogout();expired()}};
    const restore=event=>{if(event.persisted){setChecking(true);setUser(null);setSessionInfo(null);void check()}};
    void check();const timer=setInterval(()=>void check(),60000);
    window.addEventListener('pageshow',restore);window.addEventListener('focus',check);window.addEventListener('celkon:unauthorized',expired);window.addEventListener('storage',storage);
    return()=>{active=false;clearInterval(timer);window.removeEventListener('pageshow',restore);window.removeEventListener('focus',check);window.removeEventListener('celkon:unauthorized',expired);window.removeEventListener('storage',storage)};
  },[]);
  const username=user?.username,absoluteDeadline=sessionInfo?.expires_at,idleDeadline=sessionInfo?.idle_expires_at;
  useEffect(()=>{
    if(!username||!absoluteDeadline||!idleDeadline)return;
    let active=true,reporting=false;
    const deadline=Math.min(Date.parse(absoluteDeadline),Date.parse(idleDeadline));
    function expire(){if(Date.now()>=deadline){revision.current++;clearSessionCredentials();setUser(null);setSessionInfo(null);setError('Your session expired. Sign in again.')}}
    async function activity(event) {
      if(!event.isTrusted||document.visibilityState!=='visible'||reporting||Date.now()-lastReport.current<60000)return;
      if(Date.now()>=deadline){expire();return}
      reporting=true;lastReport.current=Date.now();const requestRevision=revision.current;
      try {const body=await reportActivity();if(active&&requestRevision===revision.current)setSessionInfo(body)}catch{/* Server expiry and the session check remain authoritative. */}
      finally{reporting=false}
    }
    const events=['pointerdown','keydown','wheel','touchstart'];
    for(const event of events)window.addEventListener(event,activity,{passive:true});
    const timer=setInterval(expire,1000);
    return()=>{active=false;clearInterval(timer);for(const event of events)window.removeEventListener(event,activity)};
  },[username,absoluteDeadline,idleDeadline]);
  async function signOut() {
    rememberLogout();const requestRevision=++revision.current;setUser(null);setSessionInfo(null);setError('');broadcastLogout();
    try{await endSession()}catch(failure){if(requestRevision===revision.current)setError('Signed out on this device. Server sign-out will retry when connected.');throw failure}
    finally{if(requestRevision===revision.current&&!isSessionChanging())clearSessionCredentials()}
  }
  async function signOutAll() {await endAllSessions();rememberLogout();clearLogin('All sessions signed out.');broadcastLogout()}
  async function changePassword(currentPassword,newPassword) {await updatePassword(currentPassword,newPassword);rememberLogout();clearLogin('Password changed. Sign in again.');broadcastLogout()}
  return <AuthContext.Provider value={{user,sessionInfo,signOut,signOutAll,changePassword}}>{!user && <div role="status" className="relative z-[60] border-b border-line bg-surface px-4 py-3 text-center text-xs text-muted">Dashboard access is open. Live data requires an existing authorized backend session.{error && ' The data connection is currently unavailable.'}</div>}{children}</AuthContext.Provider>;
}

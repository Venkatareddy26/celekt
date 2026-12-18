import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import './styles.css';
import {request} from './uat/client';
import {Login} from './Login';
import {App} from './App';
function Root(){
 const [session,setSession]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState('');
 useEffect(()=>{
  let stopped=false;
  const check=async()=>{try{const body=await request('auth/session');if(!stopped){setSession(body.authenticated?body:null);setError('');}}catch(e){if(!stopped)setError(e.message);}finally{if(!stopped)setLoading(false);}};
  const expired=()=>setSession(null);void check();const timer=setInterval(check,60000);
  window.addEventListener('focus',check);window.addEventListener('celekt:session-expired',expired);
  return()=>{stopped=true;clearInterval(timer);window.removeEventListener('focus',check);window.removeEventListener('celekt:session-expired',expired);};
 },[]);
 useEffect(()=>{
  if(!session)return;let last=Date.now(),busy=false;
  const deadline=()=>Math.min(Date.parse(session.expires_at),Date.parse(session.idle_expires_at));
  const timer=setInterval(()=>{if(Date.now()>=deadline())setSession(null);},1000);
  const activity=async()=>{if(busy||Date.now()-last<60000)return;busy=true;last=Date.now();try{setSession(await request('auth/activity',{method:'POST',body:{}}));}catch(e){if(e.status===401)setSession(null);}finally{busy=false;}};
  for(const event of ['pointerdown','keydown','touchstart','wheel'])window.addEventListener(event,activity,{passive:true});
  return()=>{clearInterval(timer);for(const event of ['pointerdown','keydown','touchstart','wheel'])window.removeEventListener(event,activity);};
 },[session]);
 const logout=async()=>{try{await request('auth/logout',{method:'POST',body:{}});setSession(null);}catch(e){setError(e.message);}};
 if(loading)return <div className="lg-form">Connecting to UAT…</div>;
 return <>{error&&<div className="lg-alert" role="alert">{error}</div>}{session?<App user={{...session.user,name:session.user.username,role:'Store manager'}} onLogout={logout}/>:<Login onLogin={setSession}/>}</>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><Root/></React.StrictMode>);

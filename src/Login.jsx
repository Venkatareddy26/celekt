import React,{useState} from 'react';
import LOGO from './assets/logo.png';
import {span} from './utils';
import {Num} from './ui';
import {DEMO_MODE, signIn, saveSession} from './auth';
import {DEMO_ACCOUNTS,ROLE_POLICIES} from './access';
import {STORES} from './config';

export function Login({onLogin}){
  const [email,setEmail]=useState(''),[pw,setPw]=useState(''),[show,setShow]=useState(false),[rem,setRem]=useState(true);
  const [errs,setErrs]=useState({}),[fail,setFail]=useState(''),[busy,setBusy]=useState(false),[shake,setShake]=useState(0),[forgot,setForgot]=useState(false),[,force]=useState(0);
  const dark=document.documentElement.dataset.theme==='dark';
  const bad=e=>{setErrs(e);setShake(k=>k+1)};
  const submit=async ev=>{
    ev.preventDefault();setFail('');setForgot(false);
    const e={};if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))e.email='Enter a valid email address.';
    if(!pw)e.pw='Enter your password.';else if(DEMO_MODE&&pw.length<6)e.pw='Use at least 6 characters.';
    if(Object.keys(e).length)return bad(e);
    setErrs({});setBusy(true);
    try{const u=await signIn(email.trim(),pw);saveSession(u,rem);onLogin(u)}
    catch(x){setFail(x.message||'Sign-in failed. Try again.');setShake(k=>k+1);setBusy(false)}
  };
  return <div className="login">
    <div className="lg-art">
      <div className="blob b1"/><div className="blob b2"/>
      <div className="brand"><img src={LOGO} alt="Celekt logo"/><div><b>Celekt</b><span>Store Analytics</span></div></div>
      <div>
        <h1>Know every visit. <em>Sell more</em> every day.</h1>
        <p className="sub">Footfall, stay and bounce, conversion and live camera insights for every Celekt store, in one place.</p>
        <div className="lg-stats">
          <div className="lg-stat"><b><Num v={1284}/></b><span>Groups this week</span></div>
          <div className="lg-stat"><b><Num v={24.6} fmt={v=>v.toFixed(1)+'%'}/></b><span>Conversion</span></div>
          <div className="lg-stat"><b><Num v={STORES.length}/></b><span>Stores live</span></div>
        </div>
      </div>
      <div className="tagline" style={{marginTop:0}}>Best · Next · Latest</div>
    </div>
    <div className="lg-form">
      <button className="iconbtn lg-theme" aria-label="Toggle dark mode" onClick={()=>{document.documentElement.dataset.theme=dark?'light':'dark';force(x=>x+1)}}><svg viewBox="0 0 24 24">{dark?<><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></>:<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>}</svg></button>
      <form className={'lg-card'+(shake?' shake':'')} key={shake} onSubmit={submit} noValidate>
        <h2>Welcome back</h2><p className="lead">Sign in to view your store analytics.</p>
        {DEMO_MODE&&<div className="fld"><label htmlFor="demo-account">Demo account</label><select id="demo-account" className="sel" value={DEMO_ACCOUNTS.some(account=>account.email===email)?email:''} onChange={event=>{setEmail(event.target.value);setPw('Demo123');setErrs({});setFail('');}}><option value="" disabled>Choose a role to preview</option>{DEMO_ACCOUNTS.map(account=><option key={account.email} value={account.email}>{ROLE_POLICIES[account.roleId].label}{account.roleId==='manager'?' · '+(account.storeIds[0]==='madhapur'?'Madhapur':'Vanastalipuram'):''}</option>)}</select></div>}
        {fail&&<div className="lg-alert" role="alert">{fail}</div>}
        <div className="fld"><label htmlFor="lg-email">Email</label>
          <div className="inp"><input id="lg-email" type="email" autoComplete="username" placeholder="you@celekt.com" value={email} onChange={e=>setEmail(e.target.value)} aria-invalid={!!errs.email} aria-describedby={errs.email?'lg-e1':undefined} autoFocus/></div>
          {errs.email&&<span className="ferr" id="lg-e1" role="alert">{errs.email}</span>}</div>
        <div className="fld"><label htmlFor="lg-pw">Password</label>
          <div className="inp"><input id="lg-pw" type={show?'text':'password'} autoComplete="current-password" placeholder="Your password" value={pw} onChange={e=>setPw(e.target.value)} aria-invalid={!!errs.pw} aria-describedby={errs.pw?'lg-e2':undefined} style={{paddingRight:64}}/>
            <button type="button" onClick={()=>setShow(s=>!s)} aria-label={show?'Hide password':'Show password'}>{show?'Hide':'Show'}</button></div>
          {errs.pw&&<span className="ferr" id="lg-e2" role="alert">{errs.pw}</span>}</div>
        <div className="lg-row"><label><input type="checkbox" checked={rem} onChange={e=>setRem(e.target.checked)}/>Keep me signed in</label>
          <button type="button" className="link" onClick={()=>setForgot(f=>!f)}>Forgot password?</button></div>
        {forgot&&<div className="lg-demo" style={{marginTop:-8,marginBottom:16}}>Password reset needs your auth service. Ask your Celekt admin to reset it for you.</div>}
        <button className="btn lg-btn" type="submit" disabled={busy}>{busy&&<i className="spin"/>}{busy?'Signing in…':'Sign in'}</button>
        {DEMO_MODE&&<div className="lg-demo"><b>Role preview.</b> Choose Admin, Manager or Viewer above. Demo password: <b>Demo123</b>. Permissions are demonstrated in this browser; live access requires server authorization.</div>}
        <div className="lg-foot">Sample data · Celekt Store Analytics</div>
      </form>
    </div>
  </div>;
}

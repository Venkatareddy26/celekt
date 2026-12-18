import React,{useState,useEffect,useMemo,useRef} from 'react';
import LOGO from './assets/logo.png';
import {STORES} from './config';
import {TODAY, NOWH, ms, addD, fmtD, span, hLab, hShort, N, P, pf} from './utils';
import {dayData, agg, getRange} from './data';
import {TipCtx, Row, Num, Insight, Card, Section, Delta, Spark} from './ui';
import {LineChart, BarChart, StackChart} from './charts';
import {Heat} from './Heat';
import {floorModel, FloorCanvas} from './Floor';
import {LiveCamera} from './LiveCamera';
import {Report} from './Report';
import {Timing} from './Timing';
import {Access} from './RoleAccess';
import {can,canViewSection,storeChoices} from './access';

/* ---------- app ---------- */
export const ICON={live:<><path d="m22 8-6 4 6 4V8z"/><rect x="2" y="6" width="14" height="12" rx="2"/></>,overview:<><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></>,footfall:<><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></>,stay:<><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,conv:<><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></>,audience:<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,hours:<><path d="M3 9l1-5h16l1 5"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/></>,report:<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></>};
export const NAV=[['overview','Overview','sec-overview'],['live','Live & floor','sec-live'],['footfall','Footfall','sec-footfall'],['stay','Stay & bounce','sec-stay'],['conv','Conversion','sec-conv'],['audience','Audience','sec-audience'],['hours','Store hours','sec-hours'],['report','Report','sec-report']];
export const RANGES=[['today','Today'],['yesterday','Yesterday'],['7','Last 7 Days'],['30','Last 30 Days'],['custom','Custom']];

export function App({user,onLogout}){
  const stores=storeChoices(user,STORES);
  if(!can(user,'analytics:view')||!stores.length)return <div className="lg-form"><div role="alert"><h1>Access unavailable</h1><p>Your account has no assigned store. Contact your administrator.</p><button className="btn" onClick={onLogout}>Return to sign in</button></div></div>;
  return <Dashboard user={user} onLogout={onLogout} stores={stores}/>;
}
function Dashboard({user,onLogout,stores}){
  const nav=[...NAV.filter(([, ,id])=>canViewSection(user,id)),...(can(user,'access:view')?[['overview','Access roles','sec-access']]:[])];
  const [theme,setTheme]=useState(()=>document.documentElement.dataset.theme||'light');
  const [selectedStore,setStore]=useState(stores[0].index),[range,setRange]=useState('today'),[cust,setCust]=useState({from:addD(TODAY,-14),to:addD(TODAY,-1)}),[cf,setCf]=useState(addD(TODAY,-14)),[ct,setCt]=useState(addD(TODAY,-1)),[cerr,setCerr]=useState('');
  const store=stores.some(s=>s.index===selectedStore)?selectedStore:stores[0].index;
  const [mode,setMode]=useState('i'),[active,setActive]=useState('sec-overview'),[tip,setTip]=useState(null);
  const [navOpen,setNavOpen]=useState(false);
  const menuRef=useRef(null),sidebarRef=useRef(null);
  useEffect(()=>{
    if(!navOpen)return;
    const previousOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    sidebarRef.current?.querySelector('.side-close')?.focus();
    const close=()=>setNavOpen(false);
    const onKey=event=>{
      if(event.key==='Escape'){event.preventDefault();close();}
      if(event.key==='Tab'){
        const buttons=[...sidebarRef.current.querySelectorAll('button')];
        const first=buttons[0],last=buttons[buttons.length-1];
        if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
        else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
      }
    };
    const desktop=window.matchMedia('(min-width:901px)');
    const resize=()=>{if(desktop.matches)close();};
    document.addEventListener('keydown',onKey);desktop.addEventListener('change',resize);
    return()=>{document.body.style.overflow=previousOverflow;document.removeEventListener('keydown',onKey);desktop.removeEventListener('change',resize);menuRef.current?.focus();};
  },[navOpen]);
  const tipApi=useMemo(()=>({show:(c,e)=>setTip({c,x:e.clientX,y:e.clientY}),hide:()=>setTip(null)}),[]);
  useEffect(()=>{const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&setActive(e.target.id)),{rootMargin:'-30% 0px -60% 0px'});
    nav.forEach(n=>{const el=document.getElementById(n[2]);el&&io.observe(el)});return()=>io.disconnect()},[user.roleId]);
  const r=useMemo(()=>getRange(range,cust.from,cust.to),[range,cust]),single=r.dates.length===1,isToday=single&&r.from===TODAY&&NOWH<21;
  const cur=useMemo(()=>agg(store,r.dates),[store,r]);
  const {pt,prevConv}=useMemo(()=>{const len=r.dates.length,pTo=addD(r.from,-1),pFrom=addD(pTo,-len+1),pd=isToday?[addD(TODAY,-1)]:span(pFrom,pTo);
    const days=pd.map(d=>dayData(store,d,isToday?NOWH:null)),pt={gin:0,gout:0,win:0,wout:0,conv:0};days.forEach(d=>{for(const k in pt)pt[k]+=d.tot[k]});return{pt,prevConv:P(pt.conv,pt.wout)}},[store,r,isToday]);
  const aKey=store+'|'+r.from+'|'+r.to+'|'+theme;
  const lab=single?(r.from===TODAY?'vs yesterday, same time':'vs previous day'):`vs previous ${r.dates.length} days`;
  const t=cur.t,nH=cur.days[0].hours.length;
  const pts=single?cur.days[0].hours:cur.days.map(d=>d.tot),S=k=>pts.map(p=>p[k]);
  const lbs=single?cur.hours.slice(0,nH).map(h=>hShort(h.h)):cur.days.map(d=>fmtD(d.date));
  const tips=single?cur.hours.slice(0,nH).map(h=>hLab(h.h)+' – '+hLab(h.h+1)):cur.days.map(d=>fmtD(d.date,{weekday:'short',day:'numeric',month:'short'}));
  const gi=mode==='g',kin=gi?'gin':'win',kout=gi?'gout':'wout';
  const hrs=[...cur.hours].filter(h=>h.win>0).sort((a,b)=>b.win-a.win).slice(0,5),top=hrs[0];
  const stP=P(t.stay,t.matched),bP=P(t.bounce,t.matched),br=cur.hours.map(h=>P(h.bounce,h.matched)),avgB=P(t.bounce,t.matched);
  const worst=cur.hours.filter(h=>h.matched>0).map(h=>({h:h.h,v:P(h.bounce,h.matched)})).sort((a,b)=>b.v-a.v)[0];
  const cvP=P(t.conv,t.wout),wb=t.conv+t.bagEntry,cvS=single?cur.hours.slice(0,nH).map(h=>P(h.conv,h.wout)):cur.days.map(d=>P(d.tot.conv,d.tot.wout));
  const mf=t.male+t.female,tot=Math.max(1,mf),gp=[['Male',t.male,'var(--c1)'],['Female',t.female,'var(--c2)']];
  const gs=single?cur.hours.slice(0,nH):cur.days.map(d=>d.tot),frac=k=>gs.map(g=>(g.male+g.female)?g[k]/(g.male+g.female):0);
  const fm=useMemo(()=>floorModel(store+r.from+r.to),[store,r.from,r.to]);
  const rangeText=single?fmtD(r.from,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+(isToday?' · live until '+hLab(NOWH):''):fmtD(r.from,{day:'numeric',month:'short',year:'numeric'})+' to '+fmtD(r.to,{day:'numeric',month:'short',year:'numeric'})+' · '+r.dates.length+' days';
  const apply=()=>{if(!cf||!ct)return setCerr('Choose both dates.');if(cf>ct)return setCerr('Start date must be before end date.');if(ct>TODAY)return setCerr('End date cannot be in the future.');if(span(cf,ct).length>92)return setCerr('Choose 92 days or fewer.');setCerr('');setCust({from:cf,to:ct})};
  const toggleTheme=()=>{const n=theme==='dark'?'light':'dark';document.documentElement.dataset.theme=n;setTheme(n)};
  const px=tip?(tip.x>innerWidth-290?{right:innerWidth-tip.x+14}:{left:tip.x+14}):null;
  return <TipCtx.Provider value={tipApi}><div className="app">
    {navOpen&&<button type="button" className="nav-backdrop" aria-label="Close navigation overlay" tabIndex={-1} onClick={()=>setNavOpen(false)}/>}
    <aside id="dashboard-sidebar" ref={sidebarRef} className={'side'+(navOpen?' is-open':'')} role={navOpen?'dialog':undefined} aria-modal={navOpen?true:undefined} aria-label="Dashboard navigation">
      <button type="button" className="side-close" aria-label="Close navigation" onClick={()=>setNavOpen(false)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
      <div className="brand"><img src={LOGO} alt="Celekt logo"/><div><b>Celekt</b><span>Store Analytics</span></div></div>
      <nav className="nav" aria-label="Sections"><div className="nav-l">Dashboard</div>
        {nav.map(([i,l,id])=><button key={id} className={active===id?'on':''} onClick={()=>{setNavOpen(false);document.getElementById(id)?.scrollIntoView({behavior:'smooth'});}}><svg viewBox="0 0 24 24">{ICON[i]}</svg>{l}</button>)}</nav>
      <div className="cam"><b><i className="pulse"/>Entrance camera</b>YOLO26n · ByteTrack · 9 FPS<br/>Sample data shown<div className="tagline">Best · Next · Latest</div></div>
    </aside>
    <main>
      <header className="top">
        <button ref={menuRef} type="button" className="iconbtn mobile-menu" aria-label="Open navigation" aria-controls="dashboard-sidebar" aria-expanded={navOpen} onClick={()=>setNavOpen(true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
        <div><h1>Store overview</h1><p>{rangeText}</p></div>
        <div className="ctrls">
          <select className="sel" aria-label="Store" value={store} onChange={e=>setStore(+e.target.value)}>{stores.map(s=><option key={s.id} value={s.index}>{s.n}</option>)}</select>
          <div className="seg" role="group" aria-label="Date range">{RANGES.map(([k,l])=><button key={k} aria-pressed={range===k} onClick={()=>setRange(k)}>{l}</button>)}</div>
          <div className="user"><div className="nm">{user.name}<small>{user.role}</small></div><div className="av">{user.name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase()}</div><button aria-label="Sign out" title="Sign out" onClick={onLogout}><svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg></button></div>
          <button className="iconbtn" aria-label="Toggle dark mode" onClick={toggleTheme}><svg viewBox="0 0 24 24">{theme==='dark'?<><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></>:<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>}</svg></button>
        </div>
      </header>
      {range==='custom'&&<div className="custom rise"><label>From<input type="date" value={cf} min={addD(TODAY,-365)} max={TODAY} onChange={e=>setCf(e.target.value)}/></label><label>To<input type="date" value={ct} min={addD(TODAY,-365)} max={TODAY} onChange={e=>setCt(e.target.value)}/></label><button className="btn" onClick={apply}>Apply</button><span className="err" role="alert">{cerr}</span></div>}

      <Section id="sec-overview" title="Customer footfall" sub="Walk-IN and Walk-OUT count individual people. Group counts are shown separately below.">
        <div className="grid">{[['Walk-IN','win','var(--c1)',true,'a'],['Walk-OUT','wout','var(--c2)',false,'b']].map(([n,k,c,gu,cl],i)=>
          <Card key={k} cls={'hero s6 '+cl} i={i}><div className="lab"><i style={{background:c}}/>{n}</div><div className="num"><Num v={t[k]}/></div>
            <div className="meta"><Delta cur={t[k]} prev={pt[k]} goodUp={gu} neutral={k==='wout'} lab={lab}/></div><Spark key={aKey+k} vals={S(k)} color={c}/></Card>)}</div>
        <div className="subhead">Group counts and occupancy</div>
        <div className="grid">
          <Card cls="kpi s4" i={2}><div className="lab">Group IN</div><div className="num"><Num v={t.gin}/></div><div className="meta"><Delta cur={t.gin} prev={pt.gin} lab={lab}/></div></Card>
          <Card cls="kpi s4" i={3}><div className="lab">Group OUT</div><div className="num"><Num v={t.gout}/></div><div className="meta"><Delta cur={t.gout} prev={pt.gout} neutral lab={lab}/></div></Card>
          <Card cls="kpi s4" i={4}><div className="lab">{isToday?'Inside now':'Peak occupancy'}</div><div className="num"><Num v={isToday?cur.inside:cur.peak}/></div><div className="meta">{isToday?'People currently in store':'Most people in store at once'}</div></Card>
        </div>
      </Section>

      {can(user,'camera:view')&&<Section id="sec-live" title="Live camera" sub="Entrance camera with counting line, detections and movement heatmap">
        <div className="grid"><LiveCamera user={user}/>
          <Card cls="s7" i={2}><div className="ch"><div><h3>Store floor heatmap</h3><p>{r.label} · {single?fmtD(r.from):fmtD(r.from)+' to '+fmtD(r.to)} · sample positions</p></div><div className="ramp floor-ramp" style={{margin:0}}>Less <i/> More time</div></div><FloorCanvas model={fm} theme={theme}/></Card>
          <Card cls="s5" i={3}><div className="ch"><div><h3>Zone dwell</h3><p>Share of total time in store</p></div></div>
            <div className="rank">{fm.rk.map((o,i)=><div key={o.n+r.from} className="rk" style={{gridTemplateColumns:'110px 1fr 78px'}}><span>{o.n}</span><div className="tr"><i className="growx" style={{display:'block',width:o.p/fm.rk[0].p*100+'%',animationDelay:i*70+'ms'}}/></div><b>{o.p.toFixed(0)}% · {o.m.toFixed(1)}m</b></div>)}</div>
            <Insight><b>{fm.rk[0].n}</b> holds the most visitor time. <b>{fm.rk[fm.rk.length-1].n}</b> is the least visited, so consider moving high-margin products closer to the busy zones.</Insight></Card>
        </div>
      </Section>}

      <Section id="sec-footfall" title="Footfall trends" sub={single?'Hourly view for the selected day':'Daily view for the selected range'}>
        <div className="grid">
          <Card cls="s8" i={0}><div className="ch"><div><h3>Entries and exits</h3><p>{gi?'Groups':'Individuals'}{single?' per hour':' per day'}</p></div>
            <div style={{display:'flex',gap:14,alignItems:'center',flexWrap:'wrap'}}><div className="legend"><span><i style={{background:'var(--c1)'}}/>IN</span><span><i style={{background:'var(--c2)'}}/>OUT</span></div>
            <div className="seg sm">{[['g','Groups'],['i','Individuals']].map(([k,l])=><button key={k} aria-pressed={mode===k} onClick={()=>setMode(k)}>{l}</button>)}</div></div></div>
            <LineChart key={aKey+mode} labels={lbs} tips={tips} aria="Entries and exits" series={[{name:'IN',color:'var(--c1)',values:S(kin)},{name:'OUT',color:'var(--c2)',values:S(kout)}]}/></Card>
          <Card cls="s4" i={1}><div className="ch"><div><h3>Busiest hours</h3><p>Individual entries, top 5 hours</p></div></div>
            <div className="rank">{hrs.map((h,i)=><div key={h.h+aKey} className="rk"><span>{hLab(h.h)}</span><div className="tr"><i className="growx" style={{width:h.win/top.win*100+'%',animationDelay:i*80+'ms'}}/></div><b>{N(h.win)}</b></div>)}</div>
            {top&&<Insight><b>{hLab(top.h)} to {hLab(top.h+1)}</b> is the busiest hour, with {P(top.win,t.win).toFixed(0)}% of all people entered. Schedule floor staff around it.</Insight>}</Card>
          <Card cls="s12" i={2}><div className="ch"><div><h3>Typical week</h3><p>Average individual entries by weekday and hour, last 28 full days</p></div></div><Heat key={store+theme} store={store}/></Card>
        </div>
      </Section>

      <Section id="sec-stay" title="Individual stay and bounce" sub="Each customer is matched to their own entry at exit. Stay is more than 5 minutes; bounce is 5 minutes or less.">
        <div className="grid">
          <Card cls="s5" i={0}><div className="ch"><div><h3>Visit duration</h3><p>Individual level, each customer’s entry to their own exit</p></div></div>
            <div className="big2"><div><div className="n"><Num v={stP} fmt={pf}/></div><div className="l"><i className="sw" style={{background:'var(--c1)',margin:0}}/>Stay (&gt; 5 min)</div></div>
              <div><div className="n"><Num v={bP} fmt={pf}/></div><div className="l"><i className="sw" style={{background:'var(--c2)',margin:0}}/>Bounce (≤ 5 min)</div></div></div>
            <div className="stk" key={aKey}><i className="growx" style={{width:stP+'%',background:'var(--c1)'}}/><i className="growx" style={{width:bP+'%',background:'var(--c2)',animationDelay:'.15s'}}/></div>
            <p className="note"><b>{N(t.matched)}</b> of {N(t.wout)} exited customers were matched to their entry. <b>{N(t.wout-t.matched)}</b> unmatched customers are excluded from stay and bounce rates. Staff are excluded from customer analytics. A purchase does not change the duration rule: visits of 5 minutes or less remain bounce.</p></Card>
          <Card cls="s7" i={1}><div className="ch"><div><h3>Bounce rate by hour</h3><p>Peak-hour bounce can mean customers were not attended</p></div>
            <div className="legend"><span><i style={{background:'var(--c1)'}}/>Bounce %</span><span><i style={{background:'var(--c2)'}}/>Above average + 5 pts</span></div></div>
            <BarChart key={aKey} labels={cur.hours.map(h=>hShort(h.h))} values={br} fmt={v=>Math.round(v)+'%'} avg={avgB} hl={v=>v>avgB+5} max={60} aria="Bounce rate by hour"
              tips={cur.hours.map((h,i)=><><div className="t">{hLab(h.h)} – {hLab(h.h+1)}</div><Row n="Bounce rate" v={pf(br[i])}/><Row n="Bounced customers" v={N(h.bounce)}/><Row n="Matched customers" v={N(h.matched)}/></>)}/>
            {worst&&<Insight>Bounce is highest at <b>{hLab(worst.h)}</b> ({Math.round(worst.v)}%), {Math.round(worst.v-avgB)} pts above the period average. Check whether customers were attended during this hour.</Insight>}</Card>
        </div>
      </Section>

      <Section id="sec-conv" title="Conversion" sub="Individual customers leaving with a Celekt bag or box and none at entry, divided by individual customers who exited.">
        <div className="grid">
          <Card cls="s5" i={0}><div className="ch"><div><h3>Conversion funnel</h3><p>Camera-detected, validate against POS bills</p></div></div>
            <div style={{display:'flex',alignItems:'baseline',gap:10,marginBottom:10,flexWrap:'wrap'}}><span style={{fontSize:44,fontWeight:700,letterSpacing:'-.03em'}}><Num v={cvP} fmt={pf}/></span><Delta cur={cvP} prev={prevConv} lab={lab}/></div>
            <div className="funnel" key={aKey}>{[['Customers exited',t.wout,'var(--c1)','#fff','Base for conversion'],['Left with a bag',wb,'#3fc3bb','#06201f','Celekt bag or box seen at exit'],['Carried one in',t.bagEntry,'#a6e3de','#06201f','Bag already at entry, excluded'],['Converted',t.conv,'#f7c027','#2a1f00','Bag at exit and none at entry']].map(([n,v,c,tc,s],i)=>
              <div key={n} className="fn"><div>{n}<small>{s}</small></div><div className="bar2 growx" style={{width:Math.max(8,v/Math.max(1,t.wout)*100)+'%',background:c,color:tc,animationDelay:i*110+'ms'}}>{N(v)}</div></div>)}</div></Card>
          <Card cls="s7" i={1}><div className="ch"><div><h3>{single?'Conversion by hour':'Conversion by day'}</h3><p>Converted customers ÷ exited customers</p></div></div>
            <LineChart key={aKey} labels={lbs} tips={tips} h={230} fmt={v=>Math.round(v)+'%'} yMax={Math.max(40,Math.max(...cvS))} aria="Conversion rate" series={[{name:'Conversion',color:'var(--c1)',values:cvS}]}/>
            <p className="note">Camera-based purchase estimates can miss items carried without a bag. Validate each customer’s purchase outcome against linked POS data; a bill can cover more than one person.</p></Card>
        </div>
      </Section>

      <Section id="sec-audience" title="Audience" sub="Individuals, not groups. Faces are never stored, only the predicted gender.">
        <div className="grid">
          <Card cls="s5" i={0}><div className="ch"><div><h3>Male / Female ratio</h3><p>Male % = male ÷ (male + female)</p></div></div>
            <div className="big2"><div><div className="n"><Num v={P(t.male,mf)} fmt={pf}/></div><div className="l"><i className="sw" style={{background:'var(--c1)',margin:0}}/>Male</div></div>
              <div><div className="n"><Num v={P(t.female,mf)} fmt={pf}/></div><div className="l"><i className="sw" style={{background:'var(--c2)',margin:0}}/>Female</div></div></div>
            <div className="stk" key={aKey}>{gp.map(([n,v,c],i)=><i key={n} className="growx" title={n} style={{width:v/tot*100+'%',background:c,animationDelay:i*90+'ms'}}/>)}</div>
            <div className="legend" style={{marginTop:14,gap:'8px 18px'}}>{gp.map(([n,v,c])=><span key={n}><i style={{background:c}}/>{n} <b style={{color:'var(--ink)'}}>{N(v)}</b> · {(v/tot*100).toFixed(1)}%</span>)}</div>
          </Card>
          <Card cls="s7" i={1}><div className="ch"><div><h3>{single?'Gender mix by hour':'Gender mix by day'}</h3><p>Share of male and female counts</p></div>
            <div className="legend">{gp.map(([n,,c])=><span key={n}><i style={{background:c}}/>{n}</span>)}</div></div>
            <StackChart key={aKey} labels={single?gs.map(g=>hShort(g.h)):cur.days.map(d=>fmtD(d.date))} aria="Gender mix" series={[['male','var(--c1)'],['female','var(--c2)']].map(([k,c])=>({values:frac(k),color:c}))}
              tips={gs.map((g,i)=><><div className="t">{tips[i]}</div>{[['var(--c1)','Male','male'],['var(--c2)','Female','female']].map(([c,n,k])=><Row key={k} c={c} n={n} v={N(g[k])+' · '+pf(P(g[k],g.male+g.female))}/>)}</>)}/></Card>
        </div>
      </Section>

      {can(user,'timings:view')&&<Timing cur={cur} aKey={aKey} user={user}/>}
      <Access user={user}/>
      {can(user,'reports:view')&&<Report cur={cur} range={range} user={user}/>}
      <footer>Demo data and role permissions for presentation only. Live access must be enforced by the backend.</footer>
    </main>
    {tip&&<div className="tip" role="tooltip" style={{...px,top:tip.y>140?tip.y-12:tip.y+18,transform:tip.y>140?'translateY(-100%)':'none'}}>{tip.c}</div>}
  </div></TipCtx.Provider>;
}

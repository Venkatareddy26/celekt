import React,{useMemo,useState,useEffect} from 'react';
import {OFF_OPEN, OFF_CLOSE} from './config';
import {fmtD, tLab, N, P, pf} from './utils';
import {Card, Section} from './ui';
import {demoActivity} from './report-events';
import {can} from './access';

/* ---------- table ---------- */
export function Report({cur,range,user}){
  const [requestedView,setView]=useState('daily'),[page,setPage]=useState(0);
  const view=can(user,'events:view')?requestedView:'daily';
  const activity=useMemo(()=>can(user,'events:view')?demoActivity(cur.days):[],[cur,user?.roleId]);
  useEffect(()=>setPage(0),[cur]);
  const size=50,pages=Math.max(1,Math.ceil(activity.length/size)),currentPage=Math.min(page,pages-1);
  const visible=activity.slice(currentPage*size,(currentPage+1)*size);
  const {hdr,rows,foot,csv}=useMemo(()=>{
    const hdr=['Date','Walk-IN','Walk-OUT','Individual Stay %','Individual Bounce %','Individual Conversion %','Male %','Female %','Opened','Closed','Group IN','Group OUT'];
    const mk=(lab,o,ex=[])=>[lab,N(o.win),N(o.wout),pf(P(o.stay,o.matched)),pf(P(o.bounce,o.matched)),pf(P(o.conv,o.wout)),pf(P(o.male,o.male+o.female)),pf(P(o.female,o.male+o.female))].concat(ex,[N(o.gin),N(o.gout)]);
    const rows=[...cur.days].sort((a,b)=>b.date.localeCompare(a.date)).map(d=>{const late=d.open-OFF_OPEN>10,early=d.close!=null&&OFF_CLOSE-d.close>10;
      return mk(fmtD(d.date,{weekday:'short',day:'numeric',month:'short',year:'numeric'}),d.tot,[d.open==null?'Not yet':late?<span className="flag">{tLab(d.open)+' ▲'}</span>:tLab(d.open),d.close==null?<span className="empty">Open</span>:early?<span className="flag">{tLab(d.close)+' ▼'}</span>:tLab(d.close)])});
    const foot=mk('Total / rate',cur.t,['','']);
    const txt=c=>typeof c==='object'&&c&&c.props?String(c.props.children).replace(/[▲▼]/g,'').trim():String(c);
    return{hdr,rows,foot,csv:[hdr,...rows,foot].map(r=>r.map(c=>`"${txt(c).replace(/"/g,'""')}"`).join(',')).join('\n')}},[cur]);
  const dates=cur.days.map(day=>day.date).sort();
  const custom=range==='custom',single=dates.length===1;
  const period=single?fmtD(dates[0],{day:'numeric',month:'short',year:'numeric'}):fmtD(dates[0],{day:'numeric',month:'short',year:'numeric'})+' to '+fmtD(dates[dates.length-1],{day:'numeric',month:'short',year:'numeric'});
  const download=()=>{
    if(!can(user,'reports:export'))return;
    const activityCsv=[['Date','Time (IST)','Timestamp (ISO 8601)','Direction','People','Daily Walk-IN','Daily Walk-OUT','Data source'],...activity.map(e=>[e.date,e.time,e.timestamp,e.direction,1,e.entered,e.exited,'Simulated demo timestamps'])].map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
    const filename=`celekt-${view==='activity'?'demo-activity-timestamps':custom?'custom-date-report':'daily-report'}-${dates[0]}${single?'':`-to-${dates[dates.length-1]}`}.csv`;
    const url=URL.createObjectURL(new Blob(['\uFEFF',view==='daily'?csv:activityCsv],{type:'text/csv;charset=utf-8;'}));
    const link=document.createElement('a');
    link.href=url;link.download=filename;
    document.body.appendChild(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  if(!can(user,'reports:view'))return null;
  return <Section id="sec-report" title={custom?'Custom date report':'Daily report'} sub={can(user,'reports:export')?<button type="button" className="btn ghost" onClick={download}>Download CSV</button>:null}>
    <Card i={0} style={{padding:14}}>
      <div className="seg" role="group" aria-label="Report view" style={{marginBottom:14,display:'inline-flex'}}>{[['daily','Daily totals'],...(can(user,'events:view')?[['activity','Entry / exit timestamps']]:[])].map(([key,label])=><button key={key} type="button" aria-pressed={view===key} onClick={()=>{setView(key);setPage(0);}}>{label}</button>)}</div>
      <p className="note" style={{marginBottom:14}}>{period} · {view==='daily'?'One row per day.':'All individual entries and exits, with times in IST.'} Use the date filters above to choose a day or custom date range.</p>{view==='daily'?<div className="tw"><table aria-label={custom?'Custom date report':'Daily report'}><thead><tr>{hdr.map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c}</td>)}</tr>)}</tbody><tfoot><tr>{foot.map((c,j)=><td key={j}>{c}</td>)}</tr></tfoot></table></div>:<>
        <p className="note" role="status" style={{marginBottom:14}}>Demo activity log: timestamps are simulated from hourly totals, not recorded camera events.</p>
        <div className="tw"><table aria-label="Entry and exit timestamps"><thead><tr>{['Date','Time (IST)','Timestamp','Activity','People','Daily Walk-IN','Daily Walk-OUT'].map(h=><th key={h}>{h}</th>)}</tr></thead>
          <tbody>{visible.map(e=><tr key={e.id}><td>{fmtD(e.date,{day:'numeric',month:'short',year:'numeric'})}</td><td>{e.time}</td><td>{e.timestamp}</td><td>{e.direction==='IN'?'Walk-IN':'Walk-OUT'}</td><td>1</td><td>{N(e.entered)}</td><td>{N(e.exited)}</td></tr>)}</tbody></table></div>
        <div style={{display:'flex',gap:12,alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',marginTop:14}}><span className="note">{N(activity.length)} events · Page {currentPage+1} of {pages}</span><div style={{display:'flex',gap:8}}><button type="button" className="btn ghost" disabled={currentPage===0} onClick={()=>setPage(currentPage-1)}>Previous</button><button type="button" className="btn ghost" disabled={currentPage>=pages-1} onClick={()=>setPage(currentPage+1)}>Next</button></div></div>
      </>}</Card></Section>;
}

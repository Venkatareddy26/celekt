import React,{useMemo} from 'react';
import {OFF_OPEN, OFF_CLOSE} from './config';
import {fmtD, tLab, N, P, pf} from './utils';
import {Card, Section} from './ui';

/* ---------- table ---------- */
export function Report({cur,range}){
  const {hdr,rows,foot,csv}=useMemo(()=>{
    const hdr=['Date','Group IN','Group OUT','Walk-IN','Walk-OUT','Individual Stay %','Individual Bounce %','Individual Conversion %','Male %','Female %'].concat(['Opened','Closed']);
    const mk=(lab,o,ex=[])=>[lab,N(o.gin),N(o.gout),N(o.win),N(o.wout),pf(P(o.stay,o.matched)),pf(P(o.bounce,o.matched)),pf(P(o.conv,o.wout)),pf(P(o.male,o.male+o.female)),pf(P(o.female,o.male+o.female))].concat(ex);
    const rows=[...cur.days].sort((a,b)=>b.date.localeCompare(a.date)).map(d=>{const late=d.open-OFF_OPEN>10,early=d.close!=null&&OFF_CLOSE-d.close>10;
      return mk(fmtD(d.date,{weekday:'short',day:'numeric',month:'short',year:'numeric'}),d.tot,[late?<span className="flag">{tLab(d.open)+' ▲'}</span>:tLab(d.open),d.close==null?<span className="empty">Open</span>:early?<span className="flag">{tLab(d.close)+' ▼'}</span>:tLab(d.close)])});
    const foot=mk('Total / rate',cur.t,['','']);
    const txt=c=>typeof c==='object'&&c&&c.props?String(c.props.children).replace(/[▲▼]/g,'').trim():String(c);
    return{hdr,rows,foot,csv:[hdr,...rows,foot].map(r=>r.map(c=>`"${txt(c).replace(/"/g,'""')}"`).join(',')).join('\n')}},[cur]);
  const dates=cur.days.map(day=>day.date).sort();
  const custom=range==='custom',single=dates.length===1;
  const period=single?fmtD(dates[0],{day:'numeric',month:'short',year:'numeric'}):fmtD(dates[0],{day:'numeric',month:'short',year:'numeric'})+' to '+fmtD(dates[dates.length-1],{day:'numeric',month:'short',year:'numeric'});
  const download=()=>{
    const filename=`celekt-${custom?'custom-date-report':'daily-report'}-${dates[0]}${single?'':`-to-${dates[dates.length-1]}`}.csv`;
    const url=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8;'}));
    const link=document.createElement('a');
    link.href=url;link.download=filename;
    document.body.appendChild(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  return <Section id="sec-report" title={custom?'Custom date report':'Daily report'} sub={<button type="button" className="btn ghost" onClick={download}>Download CSV</button>}>
    <Card i={0} style={{padding:14}}><p className="note" style={{marginBottom:14}}>{period} · One row per day. Use the date filters above to choose a day or custom date range.</p><div className="tw"><table aria-label={custom?'Custom date report':'Daily report'}><thead><tr>{hdr.map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c}</td>)}</tr>)}</tbody><tfoot><tr>{foot.map((c,j)=><td key={j}>{c}</td>)}</tr></tfoot></table></div></Card></Section>;
}

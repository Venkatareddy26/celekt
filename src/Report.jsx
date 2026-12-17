import React,{useState,useMemo} from 'react';
import {OFF_OPEN, OFF_CLOSE} from './config';
import {fmtD, span, hLab, tLab, N, P, pf} from './utils';
import {Card, Section} from './ui';

/* ---------- table ---------- */
export function Report({cur,single}){
  const [msg,setMsg]=useState('Copy CSV');
  const {hdr,rows,foot,csv}=useMemo(()=>{
    const hdr=[single?'Hour':'Date','Group IN','Group OUT','Walk-IN','Walk-OUT','Stay %','Bounce %','Conversion %','Male %','Female %'].concat(single?[]:['Opened','Closed']);
    const mk=(lab,o,ex=[])=>[lab,N(o.gin),N(o.gout),N(o.win),N(o.wout),pf(P(o.stay,o.matched)),pf(P(o.bounce,o.matched)),pf(P(o.conv,o.gout)),pf(P(o.male,o.male+o.female)),pf(P(o.female,o.male+o.female))].concat(ex);
    const plainT=(m,flag)=>flag;
    const rows=single?cur.days[0].hours.map(h=>mk(hLab(h.h)+' – '+hLab(h.h+1),h)):[...cur.days].reverse().map(d=>{const late=d.open-OFF_OPEN>10,early=d.close!=null&&OFF_CLOSE-d.close>10;
      return mk(fmtD(d.date,{weekday:'short',day:'numeric',month:'short'}),d.tot,[late?<span className="flag">{tLab(d.open)+' ▲'}</span>:tLab(d.open),d.close==null?<span className="empty">Open</span>:early?<span className="flag">{tLab(d.close)+' ▼'}</span>:tLab(d.close)])});
    const foot=mk('Total / avg',cur.t,single?[]:['','']);
    const txt=c=>typeof c==='object'&&c&&c.props?String(c.props.children).replace(/[▲▼]/g,'').trim():String(c);
    return{hdr,rows,foot,csv:[hdr,...rows,foot].map(r=>r.map(c=>`"${txt(c).replace(/"/g,'""')}"`).join(',')).join('\n')}},[cur,single]);
  const copy=async()=>{try{await navigator.clipboard.writeText(csv);setMsg('Copied')}catch{setMsg('Copy blocked')}setTimeout(()=>setMsg('Copy CSV'),1600)};
  return <Section id="sec-report" title={single?'Hourly report':'Date-wise report'} sub={<button className="btn ghost" onClick={copy}>{msg}</button>}>
    <Card i={0} style={{padding:14}}><div className="tw"><table><thead><tr>{hdr.map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c}</td>)}</tr>)}</tbody><tfoot><tr>{foot.map((c,j)=><td key={j}>{c}</td>)}</tr></tfoot></table></div></Card></Section>;
}

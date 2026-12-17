import React from 'react';
import {OFF_OPEN, OFF_CLOSE} from './config';
import {ms, fmtD, span, tLab} from './utils';
import {Row, Card, Section} from './ui';
import {DevChart} from './charts';

/* ---------- store timing ---------- */
export function Tile({l,v,s,i}){return <div className="tile rise" style={{'--i':i}}><div className="l">{l}</div><div className="v">{v}</div><div className="s">{s}</div></div>}
export function Timing({cur,aKey}){
  const single=cur.days.length===1,d0=cur.days[0],sg=v=>(v>0?'+':'')+v+' min';
  const ds=cur.days,cl=ds.filter(d=>d.close!=null),avgO=ds.reduce((a,d)=>a+d.open,0)/ds.length,avgC=cl.reduce((a,d)=>a+d.close,0)/Math.max(1,cl.length);
  const lateD=ds.filter(d=>d.open-OFF_OPEN>10),earlyD=ds.filter(d=>d.close!=null&&OFF_CLOSE-d.close>10);
  const al=[];ds.forEach(d=>{if(d.open-OFF_OPEN>10)al.push([d.date,'Late opening: '+tLab(d.open),sg(d.open-OFF_OPEN)]);if(d.close!=null&&OFF_CLOSE-d.close>10)al.push([d.date,'Early closing: '+tLab(d.close),sg(d.close-OFF_CLOSE)])});
  const lb=ds.map(d=>fmtD(d.date)),ov=ds.map(d=>d.open-OFF_OPEN),cv=ds.map(d=>d.close==null?null:d.close-OFF_CLOSE),dt=d=>fmtD(d.date,{weekday:'short',day:'numeric',month:'short'});
  return <Section id="sec-hours" title="Store opening and closing" sub="Detected from shutter brightness, with first and last person as backup. Official timing 10:00 AM to 9:00 PM.">
    <Card i={0}><div className="tiles">{single?<>
      <Tile i={0} l="Opened" v={tLab(d0.open)} s={sg(d0.open-OFF_OPEN)+' vs official · '+d0.oM}/>
      <Tile i={1} l="Closed" v={d0.close!=null?tLab(d0.close):'Not yet'} s={d0.close!=null?sg(d0.close-OFF_CLOSE)+' vs official · '+d0.cM:'Store is open'}/>
      <Tile i={2} l="Open duration" v={d0.close!=null?((d0.close-d0.open)/60).toFixed(1)+' h':'In progress'} s="Official 11.0 h"/>
      <Tile i={3} l="Alerts" v={lateD.length+earlyD.length} s="Late open or early close"/></>:<>
      <Tile i={0} l="Avg opening" v={tLab(Math.round(avgO))} s="Official 10:00 AM"/>
      <Tile i={1} l="Avg closing" v={cl.length?tLab(Math.round(avgC)):'n/a'} s="Official 9:00 PM"/>
      <Tile i={2} l="On-time opening" v={`${ds.length-lateD.length} / ${ds.length}`} s="Within 10 min of official"/>
      <Tile i={3} l="Alerts" v={lateD.length+earlyD.length} s={`${lateD.length} late open · ${earlyD.length} early close`}/></>}</div>
    {!single&&<div className="grid" style={{marginBottom:12}}>
      <div className="s6"><div className="ch"><div><h3>Opening vs 10:00 AM</h3><p>Minutes after official time</p></div></div>
        <DevChart key={aKey+'o'} labels={lb} values={ov} flag={ov.map(v=>v>10)} aria="Opening deviation" tips={ds.map((d,i)=><><div className="t">{dt(d)}</div><Row n="Opened" v={tLab(d.open)}/><Row n="Vs official" v={sg(ov[i])}/><Row n="Method" v={d.oM}/></>)}/></div>
      <div className="s6"><div className="ch"><div><h3>Closing vs 9:00 PM</h3><p>Minutes after official time</p></div></div>
        <DevChart key={aKey+'c'} labels={lb} values={cv} flag={cv.map(v=>v!=null&&v<-10)} aria="Closing deviation" tips={ds.map((d,i)=><><div className="t">{dt(d)}</div>{d.close==null?<Row n="Closed" v="Not yet"/>:<><Row n="Closed" v={tLab(d.close)}/><Row n="Vs official" v={sg(cv[i])}/><Row n="Method" v={d.cM}/></>}</>)}/></div></div>}
    <div className="alerts">{al.length?<>{[...al].reverse().slice(0,5).map((a,i)=><div key={a[0]+a[1]} className="al slide" style={{animationDelay:i*60+'ms'}}><svg viewBox="0 0 24 24"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/></svg><b>{a[1]}</b><span>{fmtD(a[0],{weekday:'short',day:'numeric',month:'short'})} · {a[2]}</span></div>)}{al.length>5&&<div className="note">{al.length-5} more alerts in this range.</div>}</>
      :<div className="al ok"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg><b>Store timings are on schedule</b><span>No late opening or early closing</span></div>}</div></Card></Section>;
}

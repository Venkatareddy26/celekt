import React from 'react';
import {OFF_OPEN, OFF_CLOSE} from './config';
import {fmtD, tLab, N} from './utils';
import {Row, Card, Section} from './ui';
import {DevChart} from './charts';
import {can} from './access';

/* ---------- employee attendance and store timing ---------- */
const duration=minutes=>{const m=Math.max(0,Math.round(minutes));return Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m';};
const clock=timestamp=>timestamp?new Date(timestamp).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Asia/Kolkata'}):'—';
export function Tile({l,v,s,i}){return <div className="tile rise" style={{'--i':i}}><div className="l">{l}</div><div className="v">{v}</div><div className="s">{s}</div></div>}
export function Timing({cur,aKey,user}){
  const single=cur.days.length===1,d0=cur.days[0],sg=v=>(v>0?'+':'')+v+' min';
  const ds=cur.days,opened=ds.filter(d=>d.open!=null),cl=ds.filter(d=>d.close!=null),avgO=opened.reduce((a,d)=>a+d.open,0)/Math.max(1,opened.length),avgC=cl.reduce((a,d)=>a+d.close,0)/Math.max(1,cl.length);
  const lateD=ds.filter(d=>d.open!=null&&d.open-OFF_OPEN>10),earlyD=ds.filter(d=>d.close!=null&&OFF_CLOSE-d.close>10);
  const al=[];ds.forEach(d=>{if(d.open!=null&&d.open-OFF_OPEN>10)al.push([d.date,'Late opening: '+tLab(d.open),sg(d.open-OFF_OPEN)]);if(d.close!=null&&OFF_CLOSE-d.close>10)al.push([d.date,'Early closing: '+tLab(d.close),sg(d.close-OFF_CLOSE)])});
  const lb=ds.map(d=>fmtD(d.date)),ov=ds.map(d=>d.open==null?null:d.open-OFF_OPEN),cv=ds.map(d=>d.close==null?null:d.close-OFF_CLOSE),dt=d=>fmtD(d.date,{weekday:'short',day:'numeric',month:'short'});
  const attendanceRows=ds.flatMap(d=>(d.managerAttendance?.employees??[]).map(employee=>({...employee,date:d.date})));
  const breakRows=attendanceRows.flatMap(manager=>manager.breaks.map((period,index)=>({...period,date:manager.date,number:index+1})));
  const breaks=attendanceRows.reduce((sum,e)=>sum+e.breakCount,0),breakMinutes=attendanceRows.reduce((sum,e)=>sum+e.breakMinutes,0);
  const current=d0.attendance,showAttendance=can(user,'attendance:view');
  if(!can(user,'timings:view'))return null;
  return <Section id="sec-hours" title="Store opening and closing" sub="Store opening is the first employee check-in. Store closing is the last employee final clock-out after all checked-in employees have finished. The manager’s attendance and breaks are shown separately. Official timing 10:00 AM to 9:00 PM (IST).">
    <Card i={0}><p className="note" style={{marginBottom:16}}>Demo attendance · store timings use all employees; the attendance and break history below tracks only the manager. No attendance device is connected.</p><div className="tiles">{single?<>
      <Tile i={0} l="Opened" v={d0.open!=null?tLab(d0.open):'Not yet'} s={d0.open!=null?(showAttendance?current.firstEmployee+' · ':'')+'first employee check-in · '+sg(d0.open-OFF_OPEN)+' vs official':'Waiting for first employee check-in'}/>
      <Tile i={1} l="Closed" v={d0.close!=null?tLab(d0.close):'Not yet'} s={d0.close!=null?(showAttendance?current.lastEmployee+' · ':'')+'last employee clock-out · '+sg(d0.close-OFF_CLOSE)+' vs official':d0.open!=null?'Store is open · final employee clock-out pending':'Waiting for opening'}/>
      <Tile i={2} l="Open duration" v={d0.open==null?'Not started':duration((Date.parse(current.closedAt||current.asOf)-Date.parse(current.openedAt))/60000)} s={d0.close==null&&d0.open!=null?'Elapsed since first employee check-in':'First employee check-in to last clock-out'}/>
      <Tile i={3} l="Alerts" v={lateD.length+earlyD.length} s="Late open or early close"/></>:<>
      <Tile i={0} l="Avg opening" v={opened.length?tLab(Math.round(avgO)):'n/a'} s="Official 10:00 AM"/>
      <Tile i={1} l="Avg closing" v={cl.length?tLab(Math.round(avgC)):'n/a'} s="Official 9:00 PM"/>
      <Tile i={2} l="On-time opening" v={`${opened.length-lateD.length} / ${opened.length}`} s="Within 10 min of official"/>
      <Tile i={3} l="Alerts" v={lateD.length+earlyD.length} s={`${lateD.length} late open · ${earlyD.length} early close`}/></>}</div>
    {!single&&<div className="grid" style={{marginBottom:12}}>
      <div className="s6"><div className="ch"><div><h3>Opening vs 10:00 AM</h3><p>Minutes after official time</p></div></div>
        <DevChart key={aKey+'o'} labels={lb} values={ov} flag={ov.map(v=>v!=null&&v>10)} aria="Opening deviation" tips={ds.map((d,i)=><><div className="t">{dt(d)}</div><Row n="Opened" v={d.open==null?'Not yet':tLab(d.open)}/><Row n="Vs official" v={sg(ov[i])}/><Row n="Method" v={d.oM}/></>)}/></div>
      <div className="s6"><div className="ch"><div><h3>Closing vs 9:00 PM</h3><p>Minutes after official time</p></div></div>
        <DevChart key={aKey+'c'} labels={lb} values={cv} flag={cv.map(v=>v!=null&&v<-10)} aria="Closing deviation" tips={ds.map((d,i)=><><div className="t">{dt(d)}</div>{d.close==null?<Row n="Closed" v="Not yet"/>:<><Row n="Closed" v={tLab(d.close)}/><Row n="Vs official" v={sg(cv[i])}/><Row n="Method" v={d.cM}/></>}</>)}/></div></div>}
    <div className="alerts">{al.length?<>{[...al].reverse().slice(0,5).map((a,i)=><div key={a[0]+a[1]} className="al slide" style={{animationDelay:i*60+'ms'}}><svg viewBox="0 0 24 24"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/></svg><b>{a[1]}</b><span>{fmtD(a[0],{weekday:'short',day:'numeric',month:'short'})} · {a[2]}</span></div>)}{al.length>5&&<div className="note">{al.length-5} more alerts in this range.</div>}</>
      :<div className="al ok"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg><b>{opened.length?'Attendance timings are on schedule':'Waiting for employee attendance'}</b><span>{opened.length?'No recorded late opening or early closing':'Opening and closing need confirmed employee check-in and final clock-out'}</span></div>}</div>
    {showAttendance&&<><div className="subhead">Manager attendance</div>
    <div className="tiles">
      <Tile i={0} l="Breaks taken" v={N(breaks)} s={single?'Manager’s temporary exits':'Manager breaks across selected dates'}/>
      <Tile i={1} l="Total break time" v={duration(breakMinutes)} s="Time spent outside on breaks"/>
      <Tile i={2} l="Working time" v={duration(attendanceRows.reduce((sum,e)=>sum+e.workMinutes,0))} s="Manager’s shift minus breaks"/>
      <Tile i={3} l={single?'Manager status':'Days with attendance'} v={single?(attendanceRows[0]?.status==='off'?'Checked out':attendanceRows[0]?.status==='break'?'On break':attendanceRows.length?'Working':'Not checked in'):N(attendanceRows.length)} s={single?'Final check-out is separate from a break':'One manager record per day'}/>
    </div>
    <div className="ch"><div><h3>Manager check-in and check-out</h3><p>Only the assigned store manager is tracked here. All times IST.</p></div></div>
    <div className="tw"><table aria-label="Manager attendance"><thead><tr>{['Date','Manager','Check-in','Final check-out','Breaks taken','Total break time','Working time','Status'].map(label=><th key={label}>{label}</th>)}</tr></thead>
      <tbody>{attendanceRows.map(manager=><tr key={manager.date+manager.id}>
        <td>{fmtD(manager.date,{day:'numeric',month:'short',year:'numeric'})}</td><td>{manager.name}<small style={{display:'block',color:'var(--ink-3)'}}>{manager.id}</small></td>
        <td>{clock(manager.firstCheckIn)}</td><td>{manager.lastClockOut?clock(manager.lastClockOut):'Pending'}</td><td>{N(manager.breakCount)}</td>
        <td>{duration(manager.breakMinutes)}</td><td>{duration(manager.workMinutes)}</td><td>{manager.status==='off'?'Checked out':manager.status==='break'?'On break':'Working'}</td>
      </tr>)}</tbody></table></div>
    <div className="ch" style={{marginTop:24}}><div><h3>Manager break history</h3><p>Each outing is one break. Its duration runs from going out until returning.</p></div></div>
    {breakRows.length?<div className="tw"><table aria-label="Manager break history"><thead><tr>{['Date','Break','Went out','Returned','Duration','Status'].map(label=><th key={label}>{label}</th>)}</tr></thead><tbody>
      {breakRows.map(period=><tr key={period.date+period.start}><td>{fmtD(period.date,{day:'numeric',month:'short',year:'numeric'})}</td><td>Break {period.number}</td><td>{clock(period.start)}</td><td>{period.end?clock(period.end):'Not returned yet'}</td><td>{duration(period.minutes)}</td><td>{period.active?'In progress':'Completed'}</td></tr>)}
    </tbody></table></div>:<p className="note">No manager breaks recorded for the selected dates.</p>}
    <p className="note" style={{marginTop:14}}>Each manager outing is a break until the manager returns. Store closing still waits for the final employee clock-out. Other employees are excluded from the manager attendance and break history.</p></>}
    </Card></Section>;
}

import {OPEN_H, NH, OFF_OPEN, OFF_CLOSE, STORES} from './config';
import {TODAY, NOWH, addD, dow, span} from './utils';
import {demoAttendance} from './attendance';

/* ---------- seeded sample data ---------- */
export function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
export function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const cache={};
export function dayData(store,date,cut){
  const key=store+date+(cut??'');if(cache[key])return cache[key];
  const R=rng(hash('celekt'+store+date)),f=[1.25,.85,.8,.88,.95,1.18,1.45][dow(date)]*STORES[store].f;
  const total=108*f*(.9+R()*.2),W=[.5,.8,1.0,1.15,.9,.75,.85,1.05,1.25,1.0,.6],sw=W.reduce((a,b)=>a+b);
  const r=1.5+R()*.35,conv=.2+R()*.08+(dow(date)%6===0?.02:0),m=.47+R()*.06,fe=.36+R()*.06,ch=.05+R()*.03;
  const complete=cut==null,lastIdx=complete?NH-1:Math.min(NH-1,cut-OPEN_H);
  let rows=[];
  for(let i=0;i<NH;i++){const bump=[2,3,7,8,9].includes(i)?.08:i===0?.05:0;
    rows.push({h:OPEN_H+i,gin:Math.max(1,Math.round(total*W[i]/sw*(.82+R()*.36))),on:.9+R()*.2,mt:.88+R()*.06,br:Math.min(.6,Math.max(.18,.3+bump+(R()-.5)*.1)),cv:.7+R()*.6,rn:.95+R()*.1,gm:(R()-.5)*.04})}
  rows=rows.slice(0,lastIdx+1);
  if(!complete)rows[lastIdx].gin=Math.round(rows[lastIdx].gin*.5);
  let inG=0,inI=0,peak=0;
  rows.forEach((x,i)=>{
    const lag=rows[i-1]?.gin??0,lag2=rows[i-2]?.gin??0;
    let go=Math.round((i===0?.2*x.gin:(.35*x.gin+.4*lag+.25*lag2))*x.on);
    x.win=Math.round(x.gin*r*x.rn);inG+=x.gin;
    const last=i===rows.length-1&&complete;
    x.gout=last?inG:Math.min(go,inG);inG-=x.gout;
    let wo=Math.round(x.gout*r*x.rn);inI+=x.win;
    if(last){wo=Math.max(0,inI-Math.floor(R()*3))}
    wo=Math.min(wo,inI);x.wout=wo;inI-=wo;x.inside=inI;peak=Math.max(peak,inI+x.wout);
    // Stay, bounce and conversion count individual customers; group crossings remain separate.
    x.matched=Math.round(x.wout*x.mt);x.bounce=Math.round(x.matched*x.br);x.stay=x.matched-x.bounce;
    x.conv=Math.min(x.wout,Math.round(x.wout*conv*x.cv));
    const mm=Math.min(1,Math.max(.3,m+x.gm)),ff=Math.min(1,Math.max(.2,fe-x.gm));
    x.male=Math.round(x.win*mm);x.female=Math.round(x.win*ff);x.child=Math.round(x.win*ch);x.unknown=Math.max(0,x.win-x.male-x.female-x.child);
  });
  const t={gin:0,gout:0,win:0,wout:0,matched:0,bounce:0,stay:0,conv:0,male:0,female:0,child:0,unknown:0};
  rows.forEach(x=>{for(const k in t)t[k]+=x[k]});
  t.bagEntry=Math.min(t.wout-t.conv,Math.round(t.wout*.04));t.quick=Math.round(t.conv*.18);t.peak=peak;t.inside=rows[rows.length-1].inside;
  const late=R()<.12,early=R()<.08;
  const od=late?12+Math.floor(R()*28):Math.floor(R()*14)-6,cd=early?-(15+Math.floor(R()*30)):Math.floor(R()*16)-5;
  const closing=complete?OFF_CLOSE+cd:null;
  const attendance=demoAttendance(store,date,OFF_OPEN+od,closing,complete?closing:cut*60+30,STORES[store].n.split('·')[1].trim()+' Manager');
  return cache[key]={date,hours:rows,tot:t,attendance,managerAttendance:attendance.managerAttendance,open:attendance.openMinute,close:attendance.closeMinute,oM:'First employee check-in',cM:'Last employee clock-out'};
}
export const KEYS=['gin','gout','win','wout','matched','bounce','stay','conv','male','female','child','unknown'];
export function agg(store,dates,cutToday=true){
  const days=dates.map(d=>dayData(store,d,(d===TODAY&&cutToday&&NOWH<21)?NOWH:null));
  const t={bagEntry:0,quick:0};KEYS.forEach(k=>t[k]=0);
  const hours=Array.from({length:NH},(_,i)=>{const o={h:OPEN_H+i};KEYS.forEach(k=>o[k]=0);return o});
  let peak=0,inside=0;
  days.forEach(d=>{KEYS.concat(['bagEntry','quick']).forEach(k=>t[k]+=d.tot[k]);d.hours.forEach(x=>{const a=hours[x.h-OPEN_H];KEYS.forEach(k=>a[k]+=x[k])});peak=Math.max(peak,d.tot.peak);inside=d.tot.inside});
  return{t,hours,days,peak,inside};
}
export function getRange(range,from,to){
  const y=addD(TODAY,-1);let f,t,label;
  if(range==='today'){f=t=TODAY;label='Today'}
  else if(range==='yesterday'){f=t=y;label='Yesterday'}
  else if(range==='7'){t=y;f=addD(y,-6);label='Last 7 days'}
  else if(range==='30'){t=y;f=addD(y,-29);label='Last 30 days'}
  else{f=from;t=to;label='Custom range'}
  return{from:f,to:t,label,dates:span(f,t)};
}

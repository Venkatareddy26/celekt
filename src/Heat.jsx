import React,{useMemo,useContext} from 'react';
import {OPEN_H, NH} from './config';
import {TODAY, ms, addD, dow, WD, span, hLab, hShort} from './utils';
import {dayData} from './data';
import {TipCtx, Row} from './ui';

/* ---------- heatmap (weekday x hour) ---------- */
export function Heat({store}){
  const tip=useContext(TipCtx);
  const {avg,mn,mx}=useMemo(()=>{const end=addD(TODAY,-1),days=span(addD(end,-27),end).map(d=>dayData(store,d,null));
    const sum=Array.from({length:7},()=>Array(NH).fill(0)),cnt=Array(7).fill(0);
    days.forEach(d=>{const w=dow(d.date);cnt[w]++;d.hours.forEach(h=>sum[w][h.h-OPEN_H]+=h.win)});
    const avg=sum.map((r,w)=>r.map(v=>v/Math.max(1,cnt[w]))),all=avg.flat();return{avg,mn:Math.min(...all),mx:Math.max(...all)}},[store]);
  return <><div className="hm" style={{gridTemplateColumns:`44px repeat(${NH},minmax(0,1fr))`}}>
    <div/>{Array.from({length:NH},(_,i)=><div key={i} className="cl">{hShort(OPEN_H+i)}</div>)}
    {[1,2,3,4,5,6,0].map((w,ri)=><React.Fragment key={w}><div className="rl">{WD[w]}</div>
      {avg[w].map((v,i)=>{const t=(v-mn)/(mx-mn||1);
        return <div key={i} className={'c '+(t>.5?'hi':'lo')} style={{animationDelay:(ri*60+i*18)+'ms',background:`color-mix(in srgb,var(--seq-hi) ${Math.round(t*100)}%,var(--seq-lo))`}}
          onPointerMove={e=>tip.show(<><div className="t">{WD[w]} · {hLab(OPEN_H+i)} – {hLab(OPEN_H+i+1)}</div><Row n="Avg people entered" v={v.toFixed(1)}/></>,e)} onPointerLeave={tip.hide}>{Math.round(v)}</div>})}</React.Fragment>)}
  </div><div className="ramp">Quieter <i/> Busier</div></>;
}

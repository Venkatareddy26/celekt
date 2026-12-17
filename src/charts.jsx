import React,{useState,useContext} from 'react';
import {ms, N} from './utils';
import {TipCtx, Row, useW, axisY, range0} from './ui';

/* ---------- charts ---------- */
export function LineChart({labels,tips,series,h=270,fmt=N,yMax,area=true,aria}){
  const tip=useContext(TipCtx),[ref,W]=useW(),[hi,setHi]=useState(null);
  const m={l:40,r:14,t:10,b:28},iw=W-m.l-m.r,ih=h-m.t-m.b,n=labels.length;
  const max=yMax||Math.max(1,...series.flatMap(s=>s.values)),{step,top}=axisY(max);
  const x=i=>m.l+(n===1?iw/2:i*iw/(n-1)),y=v=>m.t+ih-v/top*ih;
  const every=Math.max(1,Math.ceil(n/Math.max(2,Math.floor(iw/58))));
  const move=e=>{const b=e.currentTarget.ownerSVGElement.getBoundingClientRect(),px=(e.clientX-b.left)*W/b.width;
    let i=n===1?0:Math.round((px-m.l)/iw*(n-1));i=Math.max(0,Math.min(n-1,i));setHi(i);
    tip.show(<><div className="t">{tips?tips[i]:labels[i]}</div>{series.map(s=><Row key={s.name} c={s.color} n={s.name} v={fmt(s.values[i])}/>)}</>,e)};
  return <div ref={ref} className="chart"><svg viewBox={`0 0 ${W} ${h}`} height={h} role="img" aria-label={aria}>
    {range0(top,step).map(v=><g key={v}><line className={v===0?'axis-l':'grid-l'} x1={m.l} x2={W-m.r} y1={y(v)} y2={y(v)}/><text className="tk" x={m.l-8} y={y(v)+4} textAnchor="end">{fmt(v)}</text></g>)}
    {labels.map((l,i)=>i%every===0&&<text key={i} className="tk" x={x(i)} y={h-8} textAnchor="middle">{l}</text>)}
    {series.map((s,k)=>{const d=s.values.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join('');return <g key={s.name}>
      {area&&k===0&&<path className="fadein" d={d+`L${x(n-1)} ${y(0)}L${x(0)} ${y(0)}Z`} style={{fill:s.color,'--o':.12}}/>}
      <path className="draw" pathLength="1" d={d} fill="none" style={{stroke:s.color}} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
      {n<=2&&s.values.map((v,i)=><circle key={i} cx={x(i)} cy={y(v)} r="4" style={{fill:s.color}}/>)}</g>})}
    {hi!=null&&<><line className="xh" x1={x(hi)} x2={x(hi)} y1={m.t} y2={m.t+ih}/>{series.map(s=><circle key={s.name} cx={x(hi)} cy={y(s.values[hi])} r="4.5" style={{fill:s.color,stroke:'var(--surface)',strokeWidth:2}}/>)}</>}
    <rect x={m.l} y={m.t} width={iw} height={ih} fill="transparent" onPointerMove={move} onPointerLeave={()=>{setHi(null);tip.hide()}}/>
  </svg></div>;
}
export function BarChart({labels,values,tips,h=250,fmt=v=>v,hl,avg,max,aria}){
  const tip=useContext(TipCtx),[ref,W]=useW();
  const m={l:40,r:10,t:16,b:28},iw=W-m.l-m.r,ih=h-m.t-m.b,n=labels.length;
  const {step,top}=axisY(max||Math.max(1,...values)*1.1),y=v=>m.t+ih-v/top*ih,bw=iw/n,w=Math.min(34,bw-4);
  const every=Math.max(1,Math.ceil(n/Math.floor(iw/40)));
  return <div ref={ref} className="chart"><svg viewBox={`0 0 ${W} ${h}`} height={h} role="img" aria-label={aria}>
    {range0(top,step).map(v=><g key={v}><line className={v===0?'axis-l':'grid-l'} x1={m.l} x2={W-m.r} y1={y(v)} y2={y(v)}/><text className="tk" x={m.l-8} y={y(v)+4} textAnchor="end">{fmt(v)}</text></g>)}
    {avg!=null&&<g><line x1={m.l} x2={W-m.r} y1={y(avg)} y2={y(avg)} style={{stroke:'var(--ink-2)'}} strokeDasharray="4 4"/><text className="tk" x={W-m.r} y={y(avg)-5} textAnchor="end">Avg {fmt(avg)}</text></g>}
    {values.map((v,i)=>{const cx=m.l+bw*i+bw/2,x0=cx-w/2,hh=Math.max(0,y(0)-y(v)),r=Math.min(4,hh/2,w/2),on=hl&&hl(v,i);
      return <g key={i}><path className="bar grow" style={{animationDelay:i*40+'ms',fill:on?'var(--c2)':'var(--c1)'}} d={`M${x0} ${y(0)}V${y(v)+r}Q${x0} ${y(v)} ${x0+r} ${y(v)}H${x0+w-r}Q${x0+w} ${y(v)} ${x0+w} ${y(v)+r}V${y(0)}Z`}
        onPointerMove={e=>tip.show(tips[i],e)} onPointerLeave={tip.hide}/>
        {on&&<text className="dl fadein" x={cx} y={y(v)-6} textAnchor="middle">{fmt(v)}</text>}
        {i%every===0&&<text className="tk" x={cx} y={h-8} textAnchor="middle">{labels[i]}</text>}</g>})}
  </svg></div>;
}
export function StackChart({labels,series,tips,h=270,aria}){
  const tip=useContext(TipCtx),[ref,W]=useW();
  const m={l:40,r:10,t:10,b:28},iw=W-m.l-m.r,ih=h-m.t-m.b,n=labels.length,y=v=>m.t+ih-v*ih,bw=iw/n,w=Math.min(40,bw-4),every=Math.max(1,Math.ceil(n/Math.floor(iw/42)));
  return <div ref={ref} className="chart"><svg viewBox={`0 0 ${W} ${h}`} height={h} role="img" aria-label={aria}>
    {[0,.25,.5,.75,1].map(v=><g key={v}><line className={v===0?'axis-l':'grid-l'} x1={m.l} x2={W-m.r} y1={y(v)} y2={y(v)}/><text className="tk" x={m.l-8} y={y(v)+4} textAnchor="end">{v*100}%</text></g>)}
    {labels.map((l,i)=>{const cx=m.l+bw*i+bw/2,x0=cx-w/2;let acc=0;
      return <g key={i}><g className="grow" style={{animationDelay:i*35+'ms'}} onPointerMove={e=>tip.show(tips[i],e)} onPointerLeave={tip.hide}>
        {series.map((se,k)=>{const v=se.values[i];if(v<=0)return null;const y1=y(acc+v),hh=y(acc)-y1,gap=hh>3?1:0;acc+=v;
          return <rect key={k} x={x0} y={y1+gap} width={w} height={Math.max(0,hh-gap*2)} rx={k===series.length-1?4:0} style={{fill:se.color}}/>})}</g>
        {i%every===0&&<text className="tk" x={cx} y={h-8} textAnchor="middle">{l}</text>}</g>})}
  </svg></div>;
}
export function DevChart({labels,values,flag,tips,h=210,aria}){
  const tip=useContext(TipCtx),[ref,W]=useW();
  const m={l:42,r:12,t:12,b:28},iw=W-m.l-m.r,ih=h-m.t-m.b,n=labels.length,vv=values.filter(v=>v!=null);
  const lo=Math.min(-10,...vv),hi=Math.max(20,...vv),{step}=axisY(Math.max(Math.abs(lo),hi),3);
  const lo2=lo<0?-step*Math.ceil(-lo/step):0,hi2=Math.max(step,step*Math.ceil(hi/step));
  const y=v=>m.t+ih-(v-lo2)/(hi2-lo2)*ih,x=i=>m.l+iw*(i+.5)/n,every=Math.max(1,Math.ceil(n/Math.floor(iw/46)));
  const ticks=[];for(let v=lo2;v<=hi2+1e-9;v+=step)ticks.push(v);
  return <div ref={ref} className="chart"><svg viewBox={`0 0 ${W} ${h}`} height={h} role="img" aria-label={aria}>
    {ticks.map(v=><g key={v}><line className={v===0?'axis-l':'grid-l'} x1={m.l} x2={W-m.r} y1={y(v)} y2={y(v)} style={v===0?{stroke:'var(--ink-2)'}:null} strokeDasharray={v===0?'4 3':null}/><text className="tk" x={m.l-8} y={y(v)+4} textAnchor="end">{v>0?'+':''}{v}</text></g>)}
    {values.map((v,i)=>{if(v==null)return null;const f=flag[i],c=f?'var(--c2)':'var(--c1)';
      return <g key={i} className="pop" style={{animationDelay:i*25+'ms',transformBox:'fill-box',transformOrigin:'center'}}>
        <line x1={x(i)} x2={x(i)} y1={y(0)} y2={y(v)} style={{stroke:c,opacity:.35}} strokeWidth="2"/>
        {f?<path d={`M${x(i)} ${y(v)-6.5}l6.5 6.5-6.5 6.5-6.5-6.5z`} style={{fill:c,stroke:'var(--surface)',strokeWidth:2}} onPointerMove={e=>tip.show(tips[i],e)} onPointerLeave={tip.hide}/>
          :<circle cx={x(i)} cy={y(v)} r="5" style={{fill:c,stroke:'var(--surface)',strokeWidth:2}} onPointerMove={e=>tip.show(tips[i],e)} onPointerLeave={tip.hide}/>}
        {i%every===0&&<text className="tk" x={x(i)} y={h-8} textAnchor="middle">{labels[i]}</text>}</g>})}
  </svg></div>;
}

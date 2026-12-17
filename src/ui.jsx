import React,{useState,useEffect,useRef,createContext} from 'react';
import {RED} from './config';
import {span, N} from './utils';

/* ---------- shared UI ---------- */
export const TipCtx=createContext({show(){},hide(){}});
export const Row=({c,n,v})=><div className="r"><span>{c&&<i className="sw" style={{background:c}}/>}{n}</span><b>{v}</b></div>;
export function useW(){const ref=useRef(null),[w,setW]=useState(600);
  useEffect(()=>{const el=ref.current;if(!el)return;setW(Math.max(280,el.clientWidth||600));const ro=new ResizeObserver(([e])=>setW(Math.max(280,Math.floor(e.contentRect.width))));ro.observe(el);return()=>ro.disconnect()},[]);return[ref,w]}
export function Num({v,fmt=N,dur=900}){
  const [d,setD]=useState(0),from=useRef(0);
  useEffect(()=>{if(RED){setD(v);from.current=v;return}let raf,t0;const a=from.current;
    const tick=t=>{t0??=t;const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3),c=a+(v-a)*e;setD(c);from.current=c;if(p<1)raf=requestAnimationFrame(tick)};
    raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf)},[v]);
  return <>{fmt(d)}</>;
}
export const Info=()=><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>;
export const Insight=({children})=><div className="insight"><Info/><span>{children}</span></div>;
export const Card=({cls='',i=0,children,...r})=><div className={'card rise '+cls} style={{'--i':i,...(r.style||{})}}>{children}</div>;
export const Section=({id,title,sub,children})=><section id={id}><div className="sh"><h2>{title}</h2>{sub&&<p>{sub}</p>}</div>{children}</section>;
export const upI=<svg viewBox="0 0 10 10"><path d="M5 1l4 7H1z"/></svg>,dnI=<svg viewBox="0 0 10 10"><path d="M5 9L1 2h8z"/></svg>;
export function Delta({cur,prev,goodUp=true,neutral,lab}){
  if(!prev)return <span className="tag">No prior data</span>;
  const p=(cur-prev)/prev*100,a=Math.abs(p)<.05,cls=neutral||a?'':((p>0)===goodUp?'good':'bad');
  return <><span className={'tag '+cls}>{!a&&(p>0?upI:dnI)}{a?'0.0':Math.abs(p).toFixed(1)}%</span><span>{lab}</span></>;
}
export function Spark({vals,color}){
  const W=400,H=64,n=vals.length,max=Math.max(1,...vals),x=i=>n===1?W/2:i*W/(n-1),y=v=>H-6-v/max*(H-16);
  const d=vals.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join('');
  return <svg className="spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true"><path className="fadein" d={d+`L${W} ${H}L0 ${H}Z`} style={{fill:color,'--o':.14}}/><path className="draw" pathLength="1" d={d} fill="none" style={{stroke:color}} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round"/></svg>;
}
export function niceStep(x){const p=10**Math.floor(Math.log10(x||1)),f=x/p;return(f<=1?1:f<=2?2:f<=5?5:10)*p}
export function axisY(max,ticks=4){const step=Math.max(1,niceStep(max/ticks)),top=step*Math.max(1,Math.ceil(max/step));return{step,top}}
export const range0=(top,step)=>{const a=[];for(let v=0;v<=top+1e-9;v+=step)a.push(v);return a};

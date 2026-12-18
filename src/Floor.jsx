import React,{useEffect,useRef} from 'react';
import {hash, rng} from './data';
import {useW} from './ui';

/* ---------- floor heatmap ---------- */
export const ZONES=[{n:'Entrance',x:.38,y:.84,w:.24,h:.14,wt:1},{n:'New arrivals',x:.38,y:.4,w:.24,h:.22,wt:.9},{n:'Display wall',x:.03,y:.12,w:.2,h:.62,wt:.8},{n:'Accessories',x:.77,y:.3,w:.2,h:.42,wt:.7},{n:'Billing counter',x:.68,y:.05,w:.29,h:.17,wt:1.1},{n:'Service desk',x:.27,y:.05,w:.28,h:.14,wt:.5}];
export const GW=64,GH=32;
export function floorModel(seedKey){
  const R=rng(hash('floor'+seedKey)),ws=ZONES.map(z=>z.wt*(.7+R()*.6)),g=new Float32Array(GW*GH);
  const hot=ZONES.map((z,i)=>({cx:(z.x+z.w/2)*GW,cy:(z.y+z.h/2)*GH,sx:z.w*GW*.5,sy:z.h*GH*.5,w:ws[i]}));
  const path=[[.5,.97],[.5,.8],[.5,.52],[.62,.34],[.8,.16]];
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){let v=0;
    hot.forEach(o=>v+=o.w*Math.exp(-(((x-o.cx)**2)/(2*o.sx**2)+((y-o.cy)**2)/(2*o.sy**2))));
    path.forEach(([px,py])=>v+=.35*Math.exp(-(((x-px*GW)**2)/(2*7**2)+((y-py*GH)**2)/(2*4**2))));g[y*GW+x]=v}
  const sc=ZONES.map(z=>{let s=0,n=0;for(let y=Math.floor(z.y*GH);y<Math.min(GH,Math.ceil((z.y+z.h)*GH));y++)for(let x=Math.floor(z.x*GW);x<Math.min(GW,Math.ceil((z.x+z.w)*GW));x++){s+=g[y*GW+x];n++}return{n:z.n,v:s/Math.max(1,n)*(z.w*z.h)}});
  const tot=sc.reduce((a,b)=>a+b.v,0),rk=sc.map(o=>({...o,p:o.v/tot*100,m:1.2+((hash(o.n+seedKey)%40)/10)})).sort((a,b)=>b.p-a.p);
  return{g,rk};
}
export const hx=c=>{c=c.trim().replace('#','');return[0,2,4].map(i=>parseInt(c.substr(i,2),16))};
export function FloorCanvas({model,theme}){
  const cv=useRef(null),[box,W]=useW();
  useEffect(()=>{const el=cv.current;if(!el)return;const w=W,h=Math.round(w*.5),dpr=devicePixelRatio||1;
    el.width=w*dpr;el.height=h*dpr;el.style.height=h+'px';const ctx=el.getContext('2d');ctx.scale(dpr,dpr);
    const cs=getComputedStyle(document.documentElement),css=n=>cs.getPropertyValue(n).trim(),lo=hx(css('--floor-lo')),mid=hx(css('--floor-mid')),hi=hx(css('--floor-hi')),{g}=model;
    const mx=Math.max(...g),off=document.createElement('canvas');off.width=GW;off.height=GH;const oc=off.getContext('2d'),im=oc.createImageData(GW,GH);
    for(let i=0;i<g.length;i++){const t=Math.pow(g[i]/mx,.85),from=t<.5?lo:mid,to=t<.5?mid:hi,blend=t<.5?t*2:(t-.5)*2;for(let k=0;k<3;k++)im.data[i*4+k]=from[k]+(to[k]-from[k])*blend;im.data[i*4+3]=255}
    oc.putImageData(im,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.clearRect(0,0,w,h);
    ctx.save();ctx.beginPath();ctx.roundRect(0,0,w,h,12);ctx.clip();ctx.drawImage(off,0,0,w,h);ctx.restore();
    ctx.font='600 11.5px Inter,system-ui,sans-serif';ctx.textBaseline='middle';
    ZONES.forEach(z=>{ctx.strokeStyle=css('--surface');ctx.globalAlpha=.9;ctx.lineWidth=1.5;ctx.setLineDash([5,4]);ctx.beginPath();ctx.roundRect(z.x*w,z.y*h,z.w*w,z.h*h,8);ctx.stroke();ctx.setLineDash([]);
      const tw=ctx.measureText(z.n).width+14;ctx.fillStyle=css('--surface');ctx.globalAlpha=.9;ctx.beginPath();ctx.roundRect(z.x*w+6,z.y*h+6,tw,20,10);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle=css('--ink');ctx.fillText(z.n,z.x*w+13,z.y*h+16)});
    ctx.fillStyle=css('--brand-y');ctx.fillRect(w*.44,h-5,w*.12,5);
  },[model,W,theme]);
  return <div ref={box}><canvas ref={cv} className="floor" aria-label="Store floor heatmap" key={model.rk[0].n+model.rk[0].p}/></div>;
}

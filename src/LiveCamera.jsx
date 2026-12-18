import React,{useState,useEffect,useRef,useCallback} from 'react';
import Hls from 'hls.js';
import {CAMERA_URL, RED} from './config';
import {span} from './utils';
import {Num, Card} from './ui';
import {can} from './access';

/* ---------- live camera ---------- */
export const HELP0='Browsers cannot play rtsp:// directly. Restream the RTSP camera to HLS or WebRTC with go2rtc or MediaMTX, then paste the HLS URL here. Until then a simulated entrance is shown.';
export function LiveCamera({user}){return can(user,'camera:view')?<Camera user={user}/>:null;}
function Camera({user}){
  const canConfigure=can(user,'camera:configure');
  const sRef=useRef(),oRef=useRef(),vRef=useRef(),iRef=useRef(),hlsRef=useRef(null);
  const [status,setStatus]=useState(['DEMO FEED','demo']),[help,setHelp]=useState([HELP0,false]),[view,setView]=useState('sim');
  const [inside,setInside]=useState(()=>14+Math.floor(Math.random()*8)),[events,setEvents]=useState([]);
  const [tg,setTg]=useState({boxes:true,line:true,heat:false}),[url,setUrl]=useState(''),[clock,setClock]=useState('');
  const L=useRef({det:[],people:[],tg,mode:'sim'});L.current.tg=tg;L.current.mode=view==='sim'?'sim':'stream';
  const addEvent=useCallback(dir=>{setInside(v=>Math.max(0,v+(dir==='IN'?1:-1)));setEvents(e=>[{dir,t:new Date(),k:Math.random()},...e].slice(0,7))},[]);
  useEffect(()=>{const f=()=>setClock(new Date().toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',second:'2-digit'}));f();const id=setInterval(f,1000);return()=>clearInterval(id)},[]);
  const setStream=useCallback(u=>{
    u=(u||'').trim();const v=vRef.current,im=iRef.current;
    if(hlsRef.current){hlsRef.current.destroy();hlsRef.current=null}
    v.pause();v.removeAttribute('src');im.removeAttribute('src');L.current.det=[];setView('sim');
    if(!u){try{localStorage.removeItem('celekt.cam')}catch{}setStatus(['DEMO FEED','demo']);setHelp([HELP0,false]);return}
    const reject=message=>{try{localStorage.removeItem('celekt.cam')}catch{}setUrl('');setStatus(['DEMO FEED','demo']);setHelp([message,true])};
    if(/^rtsps?:/i.test(u)){reject('This camera needs a server-side RTSP relay. Connect using its HTTPS HLS (.m3u8) URL.');return}
    let source;
    try{source=new URL(u,window.location.href)}catch{reject('Enter a valid HTTPS camera playback URL.');return}
    if(!['http:','https:'].includes(source.protocol)||source.username||source.password){reject('Use a browser playback URL without an embedded username or password. Keep camera credentials on the relay server.');return}
    if(window.location.protocol==='https:'&&source.protocol!=='https:'){reject('The hosted dashboard requires an HTTPS camera playback URL.');return}
    u=source.href;
    try{localStorage.setItem('celekt.cam',u)}catch{}
    const fail=()=>{setView('sim');setStatus(['STREAM ERROR','demo']);setHelp(['Could not load this stream. Check the URL, CORS headers and that it is https. Showing the demo feed instead.',true])};
    setStatus(['CONNECTING','demo']);
    if(/\.(mjpe?g)|mjpeg|\.jpg|snapshot/i.test(u)){setView('img');im.onerror=fail;im.onload=()=>{setStatus(['LIVE','on']);setHelp(['Connected (MJPEG).',false])};im.src=u;return}
    setView('video');v.onerror=fail;v.onplaying=()=>{setStatus(['LIVE','on']);setHelp(['Connected. Draw tracker boxes by calling CelektLive.setDetections([...]).',false])};
    if(/\.m3u8/i.test(u)){
      if(Hls.isSupported()){const h=new Hls({lowLatencyMode:true});hlsRef.current=h;h.on(Hls.Events.ERROR,(e,d)=>{if(d.fatal)fail()});h.loadSource(u);h.attachMedia(v)}
      else if(v.canPlayType('application/vnd.apple.mpegurl'))v.src=u;else return fail();
    }else v.src=u;
    v.play().catch(()=>{});
  },[]);
  useEffect(()=>{window.CelektLive={setStream:u=>{if(canConfigure)setStream(u)},setDetections:d=>{L.current.det=d||[]},addEvent};
    let saved='';try{if(canConfigure)saved=localStorage.getItem('celekt.cam')||''}catch{}const init=CAMERA_URL||saved;if(init){setStream(init);try{const safe=new URL(init,window.location.href);if(['http:','https:'].includes(safe.protocol)&&!safe.username&&!safe.password&&(window.location.protocol!=='https:'||safe.protocol==='https:'))setUrl(safe.href)}catch{}}return()=>{delete window.CelektLive;if(hlsRef.current){hlsRef.current.destroy();hlsRef.current=null}};},[]);
  useEffect(()=>{
    const VW=960,VH=540,LINE=.62,GWl=48,GHl=27,sim=sRef.current,ov=oRef.current;sim.width=ov.width=VW;sim.height=ov.height=VH;
    const c=sim.getContext('2d'),o=ov.getContext('2d'),heat=new Float32Array(GWl*GHl),hc=document.createElement('canvas');hc.width=GWl;hc.height=GHl;
    let pid=100,next=.4,prev=performance.now(),acc=0,raf;const S=L.current;
    const spawn=y0=>{const dir=Math.random()<.52?-1:1,n=Math.random()<.3?2:1,x0=.28+Math.random()*.44,staff=Math.random()<.08;
      for(let k=0;k<n;k++)S.people.push({id:++pid,x:x0+k*.05,y:y0??(dir<0?1.08:.2),dir,sp:.085+Math.random()*.03,staff:staff&&k===0,hue:[175,45,260,20,200,330][(Math.random()*6)|0],crossed:y0!=null,conf:.86+Math.random()*.12,sw:Math.random()*6})};
    for(let i=0;i<5;i++)spawn(.3+Math.random()*.6);
    for(let i=0;i<500;i++){const t=Math.random(),x=.5+(Math.random()-.5)*.3*(1-t*.3)+(t>.7?(Math.random()-.5)*.3:0),y=1-t*.8,gx=Math.floor(x*GWl),gy=Math.floor(y*GHl);if(gx>=0&&gx<GWl&&gy>=0&&gy<GHl)heat[gy*GWl+gx]+=Math.random()*2}
    const step=dt=>{acc+=dt;
      S.people.forEach(p=>{p.y+=p.dir*p.sp*dt;p.x+=Math.sin(acc*2+p.sw)*.0006;
        if(!p.crossed&&((p.dir<0&&p.y<=LINE)||(p.dir>0&&p.y>=LINE))){p.crossed=true;if(!p.staff)addEvent(p.dir<0?'IN':'OUT')}
        const gx=Math.min(GWl-1,Math.max(0,Math.floor(p.x*GWl))),gy=Math.min(GHl-1,Math.max(0,Math.floor(p.y*GHl)));
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=gx+dx,Y=gy+dy;if(X>=0&&X<GWl&&Y>=0&&Y<GHl)heat[Y*GWl+X]+=dt*(dx||dy?.4:1)}});
      S.people=S.people.filter(p=>p.y>.1&&p.y<1.15);
      S.det=S.people.map(p=>{const s=.14+.3*Math.min(1,p.y),w=s*.4*VH/VW;return{id:p.id,x:p.x-w/2,y:p.y-s,w,h:s,label:p.staff?'Staff · excluded':'ID '+p.id+' · '+p.conf.toFixed(2),staff:p.staff}})};
    const scene=()=>{const W=VW,H=VH;let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#143533');g.addColorStop(.3,'#0c2120');g.addColorStop(1,'#10292a');c.fillStyle=g;c.fillRect(0,0,W,H);
      for(let i=0;i<8;i++){const x=20+i*(W-40)/8;c.fillStyle='#1a3f3d';c.fillRect(x,.06*H,(W-40)/8-10,.2*H);
        for(let k=0;k<5;k++){c.fillStyle=['#f7c027','#4a5568','#01a09c','#e2e8f0','#6b7280'][(i+k)%5];c.globalAlpha=.6;c.fillRect(x+6+k*((W-40)/8-22)/5,.1*H+(k%2)*.07*H,12,26);c.globalAlpha=1}}
      c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=1;
      for(let i=-6;i<=14;i++){c.beginPath();c.moveTo(W/2+(i-4)*18,.3*H);c.lineTo(i*W/8-W/16,H);c.stroke()}
      for(let i=1;i<9;i++){const y=.3*H+(H*.7)*Math.pow(i/9,1.7);c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
      g=c.createLinearGradient(0,.86*H,0,H);g.addColorStop(0,'rgba(200,245,240,0)');g.addColorStop(1,'rgba(200,245,240,.3)');c.fillStyle=g;c.fillRect(W*.25,.86*H,W*.5,.14*H);
      c.strokeStyle='rgba(247,192,39,.5)';c.lineWidth=2;c.strokeRect(W*.25,.9*H,W*.5,.1*H+2);
      [...S.people].sort((a,b)=>a.y-b.y).forEach(p=>{const s=(.14+.3*Math.min(1,p.y))*H,w=s*.4,x=p.x*W,y=p.y*H;
        c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x,y,w*.7,w*.18,0,0,7);c.fill();
        c.fillStyle=p.staff?'#1d4f66':`hsl(${p.hue} 42% 52%)`;c.beginPath();c.roundRect(x-w/2,y-s*.78,w,s*.5,w*.25);c.fill();
        c.fillStyle='#232f35';c.fillRect(x-w*.38,y-s*.3,w*.32,s*.3);c.fillRect(x+w*.06,y-s*.3,w*.32,s*.3);
        if(p.staff){c.fillStyle='#f7c027';c.fillRect(x-w*.1,y-s*.78,w*.2,s*.5)}
        c.fillStyle='#d9b8a0';c.beginPath();c.arc(x,y-s*.88,w*.26,0,7);c.fill()})};
    const overlay=()=>{o.clearRect(0,0,VW,VH);const t=S.tg;
      if(t.heat){let mx=1;for(const v of heat)if(v>mx)mx=v;const cx=hc.getContext('2d'),im=cx.createImageData(GWl,GHl);
        for(let i=0;i<heat.length;i++){const k=Math.pow(heat[i]/mx,.55);im.data[i*4]=247;im.data[i*4+1]=192;im.data[i*4+2]=39;im.data[i*4+3]=Math.round(k*215)}
        cx.putImageData(im,0,0);o.imageSmoothingEnabled=true;o.drawImage(hc,0,0,VW,VH)}
      if(t.line){const y=LINE*VH;o.setLineDash([10,7]);o.strokeStyle='#f7c027';o.lineWidth=2;o.beginPath();o.moveTo(0,y);o.lineTo(VW,y);o.stroke();o.setLineDash([]);
        o.font='700 12px Inter,system-ui,sans-serif';o.fillStyle='rgba(5,18,17,.75)';o.fillRect(VW-120,y-24,110,20);o.fillRect(VW-120,y+4,110,20);o.fillStyle='#fff';o.fillText('▲ IN (inward)',VW-114,y-9);o.fillText('▼ OUT (outward)',VW-114,y+19)}
      if(t.boxes)S.det.forEach(d=>{const x=d.x*VW,y=d.y*VH,w=d.w*VW,h=d.h*VH,col=d.staff?'#f7c027':'#2ee6d6';
        o.strokeStyle=col;o.lineWidth=2;if(d.staff)o.setLineDash([5,3]);o.strokeRect(x,y,w,h);o.setLineDash([]);
        o.font='600 11px Inter,system-ui,sans-serif';const tw=o.measureText(d.label).width+10;o.fillStyle=col;o.fillRect(x,y-18,tw,18);o.fillStyle='#06201f';o.fillText(d.label,x+5,y-5)})};
    const frame=now=>{const dt=Math.min(.1,(now-prev)/1000);prev=now;
      if(S.mode==='sim'){if(!RED){next-=dt;if(next<=0){spawn();next=1.2+Math.random()*2.6}step(dt)}scene()}
      overlay();raf=requestAnimationFrame(frame)};
    raf=requestAnimationFrame(frame);return()=>cancelAnimationFrame(raf);
  },[]);
  const tgl=k=>setTg(t=>({...t,[k]:!t[k]}));
  return <>
  <Card cls="s8" i={0}>
    <div className="ch"><div><h3>CAM-01 · Entrance</h3><p>Boxes show tracker IDs; staff are detected and excluded</p></div>
      <div className="seg sm" role="group" aria-label="Video overlays">{[['boxes','Detections'],['line','Counting line'],['heat','Heatmap']].map(([k,l])=><button key={k} aria-pressed={tg[k]} onClick={()=>tgl(k)}>{l}</button>)}</div></div>
    <div className="vid">
      <video ref={vRef} muted playsInline autoPlay style={{display:view==='video'?'block':'none'}}/>
      <img ref={iRef} alt="Live camera frame" style={{display:view==='img'?'block':'none'}}/>
      <canvas ref={sRef} style={{display:view==='sim'?'block':'none'}}/><canvas ref={oRef}/>
      <span className={'chip vtl '+status[1]}><i/><span>{status[0]}</span></span>
      <span className="chip vtr">{clock}</span>
      <span className="chip vbl">CAM-01 · Entrance · 1080p · 9 FPS processing</span>
    </div>
    {canConfigure&&<div className="vctl">
      <input type="text" value={url} onChange={e=>setUrl(e.target.value)} onKeyDown={e=>e.key==='Enter'&&setStream(url)} placeholder="Paste stream URL: .m3u8 (HLS), MJPEG or MP4" aria-label="Stream URL" spellCheck="false"/>
      <button className="btn" onClick={()=>setStream(url)}>Connect</button>
      <button className="btn ghost" onClick={()=>{setUrl('');setStream('')}}>Use demo</button>
    </div>}
    {!canConfigure&&<p className="note">Camera setup is managed by your administrator.</p>}
    <p className={'help'+(help[1]?' warn':'')}>{help[0]}</p>
  </Card>
  <Card cls="s4" i={1}>
    <div className="ch"><div><h3>Live now</h3><p>Updates as people cross the line</p></div></div>
    <div style={{display:'flex',alignItems:'baseline',gap:10}}><span className="big1"><Num v={inside}/></span><span style={{color:'var(--ink-2)',fontSize:12.5}}>people inside</span></div>
    <div className="subhead" style={{marginTop:18}}>Recent crossings</div>
    <ul className="evs">{events.length?events.map(e=><li key={e.k} className="slide"><span className={'d '+(e.dir==='IN'?'in':'out')}>{e.dir==='IN'?'▲':'▼'} {e.dir}</span><span>Person crossed the line</span><time>{e.t.toLocaleTimeString('en-GB')}</time></li>):<li style={{color:'var(--ink-2)'}}>Waiting for crossings…</li>}</ul>
  </Card></>;
}

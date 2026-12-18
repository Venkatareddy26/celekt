import React,{useEffect,useRef,useState} from 'react';
import Hls from 'hls.js';
import {request} from './client';
export function Camera({camera}){
 const video=useRef(null),[attempt,setAttempt]=useState(0),[status,setStatus]=useState('Connecting to UAT camera…');
 useEffect(()=>{
  let disposed=false,hls,retry;const element=video.current;
  const fail=()=>{if(!disposed){setStatus('Camera unavailable. Counts remain available separately.');retry=setTimeout(()=>setAttempt(n=>n+1),10000);}};
  const playing=()=>{if(!disposed)setStatus('Live UAT camera');};element.addEventListener('playing',playing);element.addEventListener('error',fail);
  void(async()=>{try{
   const source=await request('dashboard/camera-source?'+new URLSearchParams({camera_id:camera}));if(disposed)return;
   if(!source.configured||!source.playback_url){setStatus('No live source configured for this camera on UAT.');return;}
   if(!/^\/api\/v1\/cameras\/[A-Za-z0-9_.-]+\/stream\/index\.m3u8$/.test(source.playback_url))throw Error('Unexpected camera path');
   if(Hls.isSupported()){hls=new Hls({lowLatencyMode:true,maxBufferLength:10,backBufferLength:0});hls.on(Hls.Events.ERROR,(_,data)=>{if(data.response?.code===401)window.dispatchEvent(new Event('celekt:session-expired'));if(data.fatal){hls.stopLoad();fail();}});hls.loadSource(source.playback_url);hls.attachMedia(element);hls.on(Hls.Events.MANIFEST_PARSED,()=>{void element.play().catch(()=>{});});}
   else if(element.canPlayType('application/vnd.apple.mpegurl')){element.src=source.playback_url;void element.play().catch(()=>{});}else setStatus('This browser does not support the camera format.');
  }catch{fail();}})();
  return()=>{disposed=true;clearTimeout(retry);hls?.destroy();element.removeEventListener('playing',playing);element.removeEventListener('error',fail);element.removeAttribute('src');element.load();};
 },[camera,attempt]);
 return <><div className="vid"><video ref={video} autoPlay muted playsInline controls style={{display:'block'}}/><span className="chip vtl">{camera}</span></div><p className="help" role="status">{status}</p><button className="btn ghost" onClick={()=>setAttempt(n=>n+1)}>Reconnect camera</button></>;
}

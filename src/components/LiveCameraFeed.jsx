import { useEffect,useRef,useState } from 'react'
import { Play,RefreshCw } from 'lucide-react'
import { useAnalytics } from '../hooks/useAnalytics'
import { apiRequest } from '../api/client'
import { cn } from '../utils/utils'

export function LiveFeed(props) {
  const {isDemo}=useAnalytics();
  if(isDemo)return <div className={cn('flex aspect-video items-center justify-center rounded-[14px] border border-line bg-surface-2 p-8 text-center text-sm text-muted',props.className)}>Demo preview · no live camera connected</div>;
  return <ConnectedLiveFeed {...props}/>;
}
function ConnectedLiveFeed({paused=false,onTogglePause,className,controls=false}) {
  const {selection}=useAnalytics(),videoRef=useRef(null),player=useRef(null),pausedValue=useRef(paused)
  const [attempt,setAttempt]=useState(0),[status,setStatus]=useState('connecting')
  useEffect(()=>{
    let disposed=false,retry
    const video=videoRef.current
    function failed(){
      if(disposed)return
      setStatus('unavailable')
      clearTimeout(retry);retry=setTimeout(()=>{if(!disposed)setAttempt(value=>value+1)},5000)
    }
    async function connect(){
      try {
        setStatus('connecting')
        const camera=await apiRequest(`/api/v1/dashboard/camera-source?${new URLSearchParams({camera_id:selection.camera})}`)
        if(disposed)return
        if(!camera.configured||!camera.playback_url){setStatus('unconfigured');return}
        const {default:Hls}=await import('hls.js')
        if(disposed)return
        if(Hls.isSupported()){
          const hls=new Hls({lowLatencyMode:true,maxBufferLength:10,backBufferLength:0,liveSyncDurationCount:2,manifestLoadingTimeOut:15000})
          player.current=hls
          hls.on(Hls.Events.MANIFEST_PARSED,()=>{if(!pausedValue.current)void video.play().catch(()=>{})})
          hls.on(Hls.Events.ERROR,(_event,data)=>{
            if(data.response?.code===401)window.dispatchEvent(new Event('celkon:unauthorized'))
            if(data.fatal){hls.stopLoad();failed()}
          })
          hls.loadSource(camera.playback_url);hls.attachMedia(video)
        }else if(video.canPlayType('application/vnd.apple.mpegurl')){
          video.src=camera.playback_url
          if(!pausedValue.current)void video.play().catch(()=>{})
        }else setStatus('unsupported')
      }catch{failed()}
    }
    const playing=()=>{if(!disposed)setStatus('live')}
    video.addEventListener('playing',playing);video.addEventListener('error',failed)
    void connect()
    return ()=>{disposed=true;clearTimeout(retry);player.current?.destroy();player.current=null;video.removeEventListener('playing',playing);video.removeEventListener('error',failed);video.removeAttribute('src');video.load()}
  },[selection.camera,attempt])
  useEffect(()=>{
    pausedValue.current=paused
    const video=videoRef.current
    if(!video)return
    if(paused)video.pause()
    else{const position=player.current?.liveSyncPosition;if(Number.isFinite(position)&&position-video.currentTime>4)video.currentTime=position;void video.play().catch(()=>{})}
  },[paused])
  const messages={connecting:'Connecting to live CCTV…',unavailable:'Live CCTV unavailable. Check the backend camera connection and FFmpeg.',unconfigured:'No live camera source is configured for this camera.',unsupported:'This browser cannot play the live CCTV stream.'}
  return <div className={cn('relative aspect-video w-full overflow-hidden rounded-[14px] border border-[#32302a] bg-[#0b0a07]',className)}>
    <video ref={videoRef} className={cn('h-full w-full object-cover',onTogglePause&&'cursor-pointer')} autoPlay muted playsInline controls={controls} onClick={onTogglePause} aria-label={`${selection.camera} live entrance CCTV`} />
    <div className="pointer-events-none absolute left-3 top-3 rounded bg-black/65 px-2 py-1 text-[10px] text-white">{selection.camera} · {status==='live'?'LIVE CCTV':'CCTV'}</div>
    {status!=='live'&&<div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/75 px-7 text-center text-xs text-white/85"><p role="status">{messages[status]}</p>{status!=='connecting'&&<button className="flex items-center gap-2 rounded border border-white/30 px-3 py-2" onClick={()=>setAttempt(value=>value+1)}><RefreshCw size={13}/>Retry live camera</button>}</div>}
    {paused&&status==='live'&&onTogglePause&&<button onClick={onTogglePause} className="absolute inset-0 flex items-center justify-center bg-black/45 text-white" aria-label="Resume live CCTV"><span className="rounded-full border border-white/30 bg-black/60 p-3"><Play size={18}/></span></button>}
  </div>
}

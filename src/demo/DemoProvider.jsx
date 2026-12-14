import { useEffect,useState } from 'react';
import { AnalyticsContext } from '../hooks/useAnalytics';
import { AuthContext } from '../hooks/useAuth';
import { selectedDates } from '../utils/date-range';
import { demoReport } from './data';
export function DemoProvider({children}) {
  const [now,setNow]=useState(Date.now),[filter,setFilter]=useState({preset:'today'}),[selection,select]=useState({source:'live',camera:'CAM-01'});
  useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),2000);return()=>clearInterval(timer);},[]);
  const dates=selectedDates(filter,now),daily=demoReport({...dates,camera:selection.camera,now});
  return <AuthContext.Provider value={{user:null,isDemo:true}}><AnalyticsContext.Provider value={{selection,select,now,filter,setFilter,dates,daily,summary:null,connection:'demo',cameras:['CAM-01','CAM-02'],dailyError:null,dailyLoading:false,isDemo:true}}><div role="status" className="border-b border-line bg-surface-2 px-4 py-2 text-center text-xs text-muted">Demo data · sample day shown at any time · no live camera or database connection</div>{children}</AnalyticsContext.Provider></AuthContext.Provider>;
}

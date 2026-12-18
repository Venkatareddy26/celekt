// The presentation build has hourly samples, not stored camera event timestamps.
// This explicit demo log reconciles to those samples and must not be used as real event history.
export function demoActivity(days){
  return [...days].sort((a,b)=>a.date.localeCompare(b.date)).flatMap(day=>{
    let entered=0,exited=0;
    return day.hours.flatMap(hour=>{
      const rows=[];
      for(const [direction,count] of [['IN',hour.win],['OUT',hour.wout]]){
        for(let i=0;i<count;i++){
          const second=hour.h*3600+(direction==='IN'?0:1800)+Math.floor((i+1)*1799/(count+1));
          const time=[Math.floor(second/3600),Math.floor(second/60)%60,second%60].map(v=>String(v).padStart(2,'0')).join(':');
          if(direction==='IN')entered++;else exited++;
          rows.push({id:`${day.date}-${hour.h}-${direction}-${i}`,date:day.date,time,timestamp:`${day.date}T${time}+05:30`,direction,entered,exited});
        }
      }
      return rows;
    });
  });
}

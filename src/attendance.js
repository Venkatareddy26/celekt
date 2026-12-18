const MINUTE=60000;
const instant=value=>Date.parse(value);
const istMinute=value=>{const d=new Date(instant(value)+330*MINUTE);return d.getUTCHours()*60+d.getUTCMinutes();};
export const attendanceTimestamp=(date,minute)=>`${date}T${String(Math.floor(minute/60)).padStart(2,'0')}:${String(minute%60).padStart(2,'0')}:00+05:30`;

// Confirmed attendance events only. Breaks never count as a final clock-out.
export function summarizeAttendance(events,asOf){
  const end=instant(asOf),seen=new Set(),staff=new Map();
  const ordered=events.filter(e=>e.id&&e.employee_id&&Number.isFinite(instant(e.observed_at))&&instant(e.observed_at)<=end).slice().sort((a,b)=>instant(a.observed_at)-instant(b.observed_at)||a.id.localeCompare(b.id));
  for(const event of ordered){
    if(seen.has(event.id))continue;seen.add(event.id);
    let employee=staff.get(event.employee_id);
    if(!employee){if(event.type!=='check_in')continue;employee={id:event.employee_id,name:event.employee_name||event.employee_id,firstCheckIn:event.observed_at,lastClockOut:null,shiftStart:null,breakStart:null,breaks:[],shiftMinutes:0,status:'off'};staff.set(employee.id,employee);}
    const time=instant(event.observed_at);
    if(event.type==='check_in'&&employee.status==='off'){employee.shiftStart=event.observed_at;employee.lastClockOut=null;employee.status='working';}
    else if(event.type==='break_start'&&employee.status==='working'){employee.breakStart=event.observed_at;employee.status='break';}
    else if((event.type==='break_end'||event.type==='clock_out')&&employee.status==='break'){
      employee.breaks.push({start:employee.breakStart,end:event.observed_at,minutes:(time-instant(employee.breakStart))/MINUTE,active:false});employee.breakStart=null;employee.status='working';
      if(event.type!=='clock_out')continue;
    }
    if(event.type==='clock_out'&&employee.status==='working'){
      employee.shiftMinutes+=(time-instant(employee.shiftStart))/MINUTE;employee.shiftStart=null;employee.lastClockOut=event.observed_at;employee.status='off';
    }
  }
  const employees=[...staff.values()].map(employee=>{
    const breaks=employee.breakStart?[...employee.breaks,{start:employee.breakStart,end:null,minutes:(end-instant(employee.breakStart))/MINUTE,active:true}]:employee.breaks;
    const breakMinutes=breaks.reduce((sum,b)=>sum+b.minutes,0);
    const shiftMinutes=employee.shiftMinutes+(employee.shiftStart?(end-instant(employee.shiftStart))/MINUTE:0);
    return {...employee,breaks,breakCount:breaks.length,breakMinutes,workMinutes:Math.max(0,shiftMinutes-breakMinutes)};
  });
  const first=employees.reduce((best,e)=>!best||instant(e.firstCheckIn)<instant(best.firstCheckIn)?e:best,null);
  const allOut=employees.length>0&&employees.every(e=>e.status==='off');
  const last=allOut?employees.reduce((best,e)=>!best||instant(e.lastClockOut)>instant(best.lastClockOut)?e:best,null):null;
  return {asOf,employees,openedAt:first?.firstCheckIn??null,closedAt:last?.lastClockOut??null,firstEmployee:first?.name??null,lastEmployee:last?.name??null,
    openMinute:first?istMinute(first.firstCheckIn):null,closeMinute:last?istMinute(last.lastClockOut):null,
    present:employees.filter(e=>e.status!=='off').length,onBreak:employees.filter(e=>e.status==='break').length,
    breakCount:employees.reduce((sum,e)=>sum+e.breakCount,0),breakMinutes:employees.reduce((sum,e)=>sum+e.breakMinutes,0)};
}

// The Vercel presentation has no connected attendance device. Keep samples explicit.
export function demoAttendance(store,date,open,close,asOfMinute){
  const events=[],seed=[...date].reduce((sum,c)=>sum+c.charCodeAt(0),store);
  const add=(employee,type,minute)=>{if(minute<=asOfMinute)events.push({id:`demo-${store}-${date}-${employee}-${type}-${minute}`,employee_id:`EMP-00${employee+1}`,employee_name:`Employee ${String(employee+1).padStart(2,'0')}`,type,observed_at:attendanceTimestamp(date,minute)});};
  for(let employee=0;employee<3;employee++){
    add(employee,'check_in',open+employee*7);
    const count=2+(seed+employee)%2;
    for(let b=0;b<count;b++){
      const start=open+110+b*155+employee*6,duration=b===1?30:10+(seed+employee+b)%3*5;
      add(employee,'break_start',start);add(employee,'break_end',start+duration);
    }
    if(close!=null)add(employee,'clock_out',close-employee*8);
  }
  const asOf=attendanceTimestamp(date,asOfMinute);
  return {...summarizeAttendance(events,asOf),events,source:'demo'};
}

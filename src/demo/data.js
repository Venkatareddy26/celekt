import { todayIST } from '../utils/date-range.js';
const iso = (date, hour, minute = 0) => new Date(`${date}T${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}:00+05:30`).toISOString();
const rate = (value, total) => total ? value / total * 100 : null;
function metrics(row) {
  const total = row.male + row.female + row.unknown;
  return { completed:row.completed,stay_count:row.stay,bounce_count:row.bounce,stay_percentage:rate(row.stay,row.completed),bounce_percentage:rate(row.bounce,row.completed),converted:row.converted,non_converted:row.non_converted,conversion_percentage:rate(row.converted,row.completed),average_visit_duration_seconds:row.completed?row.duration_seconds/row.completed:null,duration_sample_groups:row.completed,gender:{male:row.male,female:row.female,unknown:row.unknown,male_percentage:rate(row.male,total),female_percentage:rate(row.female,total),unknown_percentage:rate(row.unknown,total)} };
}
export function demoReport({from,to,camera='CAM-01',now=Date.now()}) {
  const today=todayIST(now),current=to===today,minutes=new Date(now+19800000).getUTCHours()*60+new Date(now+19800000).getUTCMinutes();
  const daily=[],hourly=[],points=[];
  for(let time=Date.parse(from+'T00:00:00Z');time<=Date.parse(to+'T00:00:00Z');time+=86400000){
    const date=new Date(time).toISOString().slice(0,10),seed=Math.floor(time/86400000)+(camera==='CAM-02'?17:0),isToday=date===today;
    const progress=isToday?Math.min(1,Math.max(0,(minutes-600)/720)):1;
    const group_in=Math.floor((74+seed%69)*progress),walk_in=Math.floor(group_in*1.8);
    const group_out=isToday&&minutes<1320?Math.floor(group_in*.73):group_in,walk_out=group_in?Math.floor(walk_in*group_out/group_in):0;
    const stay=Math.floor(group_out*.64),bounce=group_out-stay,converted=Math.floor(group_out*.38),male=Math.floor(walk_in*.51),female=Math.floor(walk_in*.45);
    const row={date,group_in,group_out,walk_in,walk_out,live_occupancy:walk_in-walk_out,completed:group_out,stay,bounce,converted,non_converted:group_out-converted,male,female,unknown:walk_in-male-female,duration_seconds:stay*680+bounce*165};
    const opened=!isToday||minutes>=600,closed=!isToday||minutes>=1320;
    row.store_timings={date,scheduled_open:iso(date,10),scheduled_close:iso(date,22),opened_at:opened?iso(date,10):null,closed_at:closed?iso(date,22):null,late_opening_minutes:opened?0:null,early_closing_minutes:closed?0:null};
    row.metrics=metrics(row);daily.push(row);
    const hours=isToday?Math.max(0,Math.min(12,Math.floor((minutes-600)/60)+1)):12;
    const weights=Array.from({length:hours},(_,i)=>[3,5,7,10,12,14,13,11,9,7,5,4][i]),weight=weights.reduce((sum,n)=>sum+n,0);
    let cumulative=0,previous={group_in:0,group_out:0,walk_in:0,walk_out:0};
    for(let index=0;index<hours;index++){
      cumulative+=weights[index];const at=iso(date,10+index),values={};
      for(const key of Object.keys(previous))values[key]=Math.round(row[key]*cumulative/weight);
      hourly.push({observed_at:at,...Object.fromEntries(Object.keys(values).map(key=>[key,values[key]-previous[key]]))});previous=values;
    }
  }
  const total={group_in:0,group_out:0,walk_in:0,walk_out:0,completed:0,stay:0,bounce:0,converted:0,non_converted:0,male:0,female:0,unknown:0,duration_seconds:0};
  for(const day of daily)for(const key of Object.keys(total))total[key]+=day[key];
  const counts={group_in:total.group_in,group_out:total.group_out,walk_in:total.walk_in,walk_out:total.walk_out,live_occupancy:daily.at(-1)?.live_occupancy||0};
  const running={group_in:0,group_out:0,walk_in:0,walk_out:0};
  points.push({observed_at:iso(from,0),...running,live_occupancy:0});
  for(const hour of hourly){for(const key of Object.keys(running))running[key]+=hour[key];points.push({observed_at:hour.observed_at,...running,live_occupancy:running.walk_in-running.walk_out});}
  const allMetrics=metrics(total),{gender,...groups}=allMetrics,last=daily.at(-1),updated=new Date(now).toISOString();
  return {store_id:'DEMO-STORE',camera_id:camera,source_kind:'live',count_source:'demo',available:true,last_updated_at:updated,generated_at:updated,
    period:{from_date:from,to_date:to,business_date:to,current,open_time:'10:00',close_time:'22:00',opens_at:last.store_timings.scheduled_open,closes_at:last.store_timings.scheduled_close,hours_label:'Full calendar day · midnight IST'},
    customer_analytics:{available:true,exclusion:{employees_excluded:true,guards_excluded:true,unconfirmed_periods:0},counts,groups,gender,points,pending_visits:counts.live_occupancy,pending_groups:Math.max(0,last.group_in-last.group_out),unresolved_visits:0},
    daily,hourly,store_timings:{...(daily.length===1?last.store_timings:{}),days:daily.map(row=>row.store_timings)},camera_status:{status:'unknown',last_seen_at:null},quality_issues:[],policy:{employees_excluded:true,demo:true}};
}

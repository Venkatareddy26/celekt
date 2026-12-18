export const istDate=(time=Date.now())=>new Date(time+19800000).toISOString().slice(0,10);
export const shift=(date,days)=>new Date(Date.parse(date+'T00:00:00Z')+days*86400000).toISOString().slice(0,10);
export function rangeDates(range,custom,now){const today=istDate(now),yesterday=shift(today,-1);const from=range==='today'?today:range==='yesterday'?yesterday:range==='7'?shift(today,-6):range==='30'?shift(today,-29):custom.from;const to=range==='yesterday'?yesterday:range==='custom'?custom.to:today;const dates=[];for(let date=from;date<=to;date=shift(date,1))dates.push(date);return {from,to,dates};}
export function aggregateDaily(reports){
 const fields=['in_groups','out_groups','walk_ins','walk_outs'],counts=Object.fromEntries(fields.map(key=>[key,0]));
 for(const report of reports)for(const key of fields){const value=report?.counts?.[key];counts[key]=counts[key]===null||!Number.isSafeInteger(value)?null:counts[key]+value;}
 const last=reports.at(-1);return {counts,inside:last?.counts?.people_inside??null,updated:reports.map(r=>r.last_updated_at).filter(Boolean).sort().at(-1)||null};
}
export function chartRows(reports){
 if(reports.length!==1)return reports.map(r=>({label:r.period.business_date,in:r.counts.in_groups,out:r.counts.out_groups})).filter(r=>r.in!==null&&r.out!==null);
 return (reports[0].points||[]).map(point=>({label:new Intl.DateTimeFormat('en-IN',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'}).format(new Date(point.observed_at)),in:point.in_groups,out:point.out_groups})).filter(r=>r.in!==null&&r.out!==null);
}
export const number=value=>value==null?'Unavailable':value.toLocaleString('en-IN');
export const percentage=(value,total)=>total>0?(value/total*100).toFixed(1)+'%':'Unavailable';

const shortTime=value=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit',hour12:true}).format(new Date(value)).toUpperCase()
export function isCurrentTradingDay(period,time){
  if(!period)return false
  let date=new Date(time+19800000),day=date.toISOString().slice(0,10)
  const minutes=value=>Number(value.slice(0,2))*60+Number(value.slice(3))
  if(period.close_time<period.open_time&&date.getUTCHours()*60+date.getUTCMinutes()<minutes(period.close_time))day=new Date(Date.parse(day+'T00:00:00Z')-86400000).toISOString().slice(0,10)
  return period.business_date===day
}
export function dailyLabels(daily){
  const period=daily?.period
  return {hours:period?.hours_label||'Full day · IST',caption:daily?.customer_analytics?.available===false?'Customer counts unavailable':!period?'Loading daily totals…':period.current?'Selected dates · through now':'Selected dates · complete',updated:daily?.last_updated_at?shortTime(daily.last_updated_at):'—'}
}

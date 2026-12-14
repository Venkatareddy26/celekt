import test from 'node:test';
import assert from 'node:assert/strict';
import {demoReport} from '../src/demo/data.js';
import {selectedDates} from '../src/utils/date-range.js';
const now=Date.parse('2026-12-12T15:00:00+05:30');
test('demo dates populate internally consistent synthetic counts',()=>{
 const report=demoReport({from:'2026-12-12',to:'2026-12-12',now});
 const {counts,groups,gender}=report.customer_analytics;
 assert.ok(counts.group_in>0);assert.ok(counts.walk_in>=counts.group_in);
 assert.equal(gender.male+gender.female+gender.unknown,counts.walk_in);
 assert.equal(groups.stay_count+groups.bounce_count,groups.completed);
 assert.equal(groups.converted+groups.non_converted,groups.completed);
 assert.equal(report.hourly.reduce((sum,row)=>sum+row.group_in,0),counts.group_in);
 assert.equal(report.camera_status.status,'unknown');assert.equal(report.policy.demo,true);
});
test('demo custom ranges use aggregate percentages and preserve daily totals',()=>{
 const report=demoReport({from:'2026-12-06',to:'2026-12-12',camera:'CAM-02',now});
 assert.equal(report.daily.length,7);
 assert.equal(report.daily.reduce((sum,row)=>sum+row.walk_in,0),report.customer_analytics.counts.walk_in);
 const groups=report.customer_analytics.groups;
 assert.equal(groups.stay_percentage,groups.stay_count/groups.completed*100);
 assert.equal(report.daily[0].live_occupancy,0);
});
test('demo stays populated before opening and throughout all 24 hours for both cameras',()=>{
 for(const camera of ['CAM-01','CAM-02']){
  let reference;
  for(let hour=0;hour<24;hour++){
   const clock=Date.parse(`2026-12-14T${String(hour).padStart(2,'0')}:00:00+05:30`);
   const report=demoReport({...selectedDates({preset:'today'},clock),camera,now:clock});
   const {counts,groups,gender}=report.customer_analytics;
   for(const key of ['group_in','group_out','walk_in','walk_out'])assert.ok(counts[key]>0,`${camera} ${hour}: ${key}`);
   assert.ok(groups.stay_percentage>0);assert.ok(groups.bounce_percentage>0);assert.ok(groups.conversion_percentage>0);assert.ok(groups.average_visit_duration_seconds>0);
   assert.ok(gender.male>0&&gender.female>0);assert.equal(report.hourly.length,12);
   if(reference)assert.deepEqual(counts,reference);else reference=counts;
  }
 }
});
test('midnight and date presets never empty the demo, and reload preserves samples',()=>{
 for(const timestamp of ['2026-12-13T23:59:59+05:30','2026-12-14T00:00:00+05:30']){
  const clock=Date.parse(timestamp);
  for(const preset of ['today','yesterday','last7','last30']){
   const dates=selectedDates({preset},clock),report=demoReport({...dates,now:clock});
   assert.ok(report.customer_analytics.counts.group_in>0);
   assert.deepEqual(demoReport({...dates,now:clock}).customer_analytics,report.customer_analytics);
  }
 }
});
test('client presentation keeps identical Today counts across different calendar dates',()=>{
 const snapshots=['2026-12-14T09:00:00+05:30','2026-12-15T15:00:00+05:30'].map(timestamp=>{
  const clock=Date.parse(timestamp);
  return demoReport({...selectedDates({preset:'today'},clock),now:clock}).customer_analytics;
 });
 assert.deepEqual(snapshots[0].counts,snapshots[1].counts);
 assert.deepEqual(snapshots[0].groups,snapshots[1].groups);
 assert.deepEqual(snapshots[0].gender,snapshots[1].gender);
});

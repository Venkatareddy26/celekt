import test from 'node:test';
import assert from 'node:assert/strict';
import {demoReport} from '../src/demo/data.js';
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

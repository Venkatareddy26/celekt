import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import handler from '../api/uat.js';
import {aggregateDaily,rangeDates,chartRows,percentage} from '../src/uat/data.js';
test('existing daily API mapping sums counts without summing occupancy or inventing metrics',()=>{
 const rows=[{counts:{in_groups:2,out_groups:1,walk_ins:4,walk_outs:2,people_inside:2},last_updated_at:'2026-12-18T05:00:00Z',period:{business_date:'2026-12-17'}},{counts:{in_groups:3,out_groups:2,walk_ins:6,walk_outs:3,people_inside:3},period:{business_date:'2026-12-18'}}];
 const result=aggregateDaily(rows);assert.deepEqual(result.counts,{in_groups:5,out_groups:3,walk_ins:10,walk_outs:5});assert.equal(result.inside,3);assert.equal(chartRows(rows).length,2);assert.equal(percentage(1,0),'Unavailable');
 assert.equal(aggregateDaily([{counts:{in_groups:null,walk_ins:0,out_groups:0,walk_outs:0}}]).counts.in_groups,null);
 assert.equal(rangeDates('today',{},Date.parse('2026-12-17T18:30:00Z')).from,'2026-12-18');
});
test('Vercel bridge enforces origin, route, credentials and body policy while preserving cookie auth',async()=>{
 const original=globalThis.fetch;let observed;
 globalThis.fetch=async(url,options)=>{observed={url:String(url),options};return new Response(JSON.stringify({authenticated:true,authentication:'cookie',csrf_token:'synthetic-test'}),{status:200,headers:{'Content-Type':'application/json','Set-Cookie':'__Host-celkon_dashboard_session=synthetic; Path=/; HttpOnly; Secure; SameSite=Strict'}});};
 const server=createServer((req,res)=>void handler(req,res));await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
 try{
  let response=await original(base+'/api/v1/auth/login',{method:'POST',headers:{Origin:base,'Content-Type':'application/json','X-Celkon-Request':'dashboard',Cookie:'unrelated=ignore; __Host-celkon_dashboard_session=previous'},body:JSON.stringify({username:'test',password:'synthetic',client_type:'browser'})});
  assert.equal(response.status,200);assert.ok(response.headers.get('set-cookie').includes('HttpOnly'));assert.equal(observed.url,'https://cstore.el91.com/api/v1/auth/login');assert.equal(observed.options.headers.Origin,'https://cstore.el91.com');assert.equal(observed.options.headers.Cookie,'__Host-celkon_dashboard_session=previous');assert.equal(observed.options.headers.Authorization,undefined);
  response=await original(base+'/api/uat?path=dashboard%2Fdaily&camera_id=CAM-01&date=2026-12-17');assert.equal(response.status,200);assert.ok(observed.url.includes('date=2026-12-17'));
  for(const path of ['/api/v1/ingest','/api/v1/other','/api/uat?path=https://elsewhere.test'])assert.equal((await original(base+path)).status,404);
  assert.equal((await original(base+'/api/v1/auth/session',{headers:{Origin:'https://attacker.test'}})).status,403);
  assert.equal((await original(base+'/api/v1/auth/session?token=secret')).status,400);
  assert.equal((await original(base+'/api/v1/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status,403);
  assert.equal((await original(base+'/api/v1/auth/login',{method:'POST',headers:{'Content-Type':'application/json','X-Celkon-Request':'dashboard'},body:'[]'})).status,400);
  globalThis.fetch=async()=>new Response('<html>not api</html>',{headers:{'Content-Type':'text/html'}});assert.equal((await original(base+'/api/v1/auth/session')).status,502);
 }finally{globalThis.fetch=original;await new Promise(resolve=>server.close(resolve));}
});

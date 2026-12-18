import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
const routes=new Map([
 ['auth/login','POST'],['auth/session','GET'],['auth/logout','POST'],['auth/activity','POST'],
 ['dashboard/daily','GET'],['dashboard/summary','GET'],['dashboard/cameras','GET'],['dashboard/history','GET'],['dashboard/camera-source','GET']
]);
const cookieNames=['__Host-celkon_dashboard_session','celkon_dashboard_session'];
const reply=(res,status,error)=>{res.statusCode=status;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error}));};
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 try{
  const host=req.headers.host;
  if(!host||/[\s/\\]/.test(host))return reply(res,400,'Invalid host');
  const page=new URL(req.url,'https://'+host),path=page.pathname.startsWith('/api/v1/')?page.pathname.slice(8):page.searchParams.get('path');
  const video=/^cameras\/[A-Za-z0-9][A-Za-z0-9_.-]{0,95}\/stream\/(index\.m3u8|segment-[0-9]{6,12}\.ts)$/.test(path||'');
  if(!routes.has(path)&&!video)return reply(res,404,'API route unavailable');
  const method=video?'GET':routes.get(path);
  if(req.method!==method)return reply(res,405,'Method not allowed');
  const origin=req.headers.origin;
  if(req.headers['sec-fetch-site']==='cross-site'||origin&&![`https://${host}`,`http://${host}`].includes(origin))return reply(res,403,'Origin denied');
  if(method==='POST'&&(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')||req.headers['x-celkon-request']!=='dashboard'))return reply(res,403,'Use the dashboard JSON client');
  const upstream=new URL(process.env.UAT_API_ORIGIN||'https://cstore.el91.com');
  if(upstream.protocol!=='https:'||upstream.username||upstream.password||upstream.pathname!=='/')return reply(res,500,'Invalid UAT origin configuration');
  const target=new URL('/api/v1/'+path,upstream);
  for(const [key,value]of page.searchParams){if(key==='path')continue;if(/^(token|access_token|authorization|api_key|csrf_token|password)$/i.test(key))return reply(res,400,'Credentials are not allowed in URLs');target.searchParams.append(key,value);}
  const headers={'Accept':video?'*/*':'application/json','Origin':upstream.origin,'Sec-Fetch-Site':'same-origin'};
  const cookies=(req.headers.cookie||'').split(';').map(x=>x.trim()).filter(x=>cookieNames.includes(x.split('=')[0]));
  if(cookies.length)headers.Cookie=cookies.join('; ');
  if(method==='POST'){headers['Content-Type']='application/json';headers['X-Celkon-Request']='dashboard';if(req.headers['x-csrf-token'])headers['X-CSRF-Token']=req.headers['x-csrf-token'];}
  let body;
  if(method==='POST'){
   if(req.body!==undefined)body=typeof req.body==='string'?req.body:JSON.stringify(req.body);
   else{const parts=[];let bytes=0;for await(const chunk of req){bytes+=chunk.length;if(bytes>65536)return reply(res,413,'Request too large');parts.push(chunk);}body=Buffer.concat(parts).toString();}
   if(Buffer.byteLength(body||'')>65536)return reply(res,413,'Request too large');
   try{const object=JSON.parse(body);if(!object||typeof object!=='object'||Array.isArray(object))throw Error();}catch{return reply(res,400,'Expected a JSON object');}
  }
  const response=await fetch(target,{method,headers,body,redirect:'manual',signal:AbortSignal.timeout(video?30000:15000)});
  if(response.status>=300&&response.status<400)return reply(res,502,'UAT redirected the API request');
  const contentType=response.headers.get('content-type')||'';
  if(!video&&!contentType.includes('application/json'))return reply(res,502,'UAT returned a webpage instead of API JSON');
  const setCookies=response.headers.getSetCookie().filter(cookie=>cookieNames.some(name=>cookie.startsWith(name+'=')));
  if(setCookies.some(cookie=>/;\s*domain=/i.test(cookie)))return reply(res,502,'UAT login cookie configuration is invalid');
  if(setCookies.length)res.setHeader('Set-Cookie',setCookies);
  for(const name of ['content-type','retry-after','x-request-id']){const value=response.headers.get(name);if(value)res.setHeader(name,value);}
  res.statusCode=response.status;
  if(response.body)await pipeline(Readable.fromWeb(response.body),res);else res.end();
 }catch{if(!res.headersSent)reply(res,502,'UAT server is unavailable. Please try again.');else res.destroy();}
}

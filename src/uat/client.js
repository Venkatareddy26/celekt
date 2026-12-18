 let csrf=null;
export async function request(path,{method='GET',body,signal}={}){
 const headers={Accept:'application/json'};
 if(method==='POST'){headers['Content-Type']='application/json';headers['X-Celkon-Request']='dashboard';if(csrf)headers['X-CSRF-Token']=csrf;}
 const response=await fetch('/api/v1/'+path,{method,headers,credentials:'same-origin',cache:'no-store',body:body===undefined?undefined:JSON.stringify(body),signal:signal?AbortSignal.any([signal,AbortSignal.timeout(15000)]):AbortSignal.timeout(15000)});
 if(!response.headers.get('content-type')?.includes('application/json'))throw Error('API routing is unavailable. Contact the server team.');
 const data=await response.json();
 if(response.status===401){csrf=null;window.dispatchEvent(new Event('celekt:session-expired'));}
 if(!response.ok){const error=Error(data.error||'UAT request failed');error.status=response.status;throw error;}
 if(data.authenticated===true){if(data.authentication!=='cookie'||data.access_token)throw Error('Deploy the matching UAT cookie authentication version.');csrf=data.csrf_token;}
 if(data.authenticated===false)csrf=null;
 return data;
}

// These client permissions demonstrate the UI only. Live APIs must authorize every request.
export const ROLE_POLICIES=Object.freeze({
  admin:{label:'Admin',permissions:['analytics:view','camera:view','camera:configure','timings:view','reports:view','reports:export','events:view','access:view']},
  manager:{label:'Manager',permissions:['analytics:view','camera:view','timings:view','attendance:view','reports:view','reports:export','events:view']},
  viewer:{label:'Viewer',permissions:['analytics:view','timings:view','reports:view']}
});
export const DEMO_ACCOUNTS=Object.freeze([
  {email:'admin@celekt.demo',name:'Demo Admin',roleId:'admin',storeIds:['madhapur','vanastalipuram']},
  {email:'manager.madhapur@celekt.demo',name:'Madhapur Manager',roleId:'manager',storeIds:['madhapur']},
  {email:'manager.vanastalipuram@celekt.demo',name:'Vanastalipuram Manager',roleId:'manager',storeIds:['vanastalipuram']},
  {email:'viewer@celekt.demo',name:'Demo Viewer',roleId:'viewer',storeIds:['madhapur','vanastalipuram']}
]);
export function demoUser(email){
  const normalized=String(email||'').trim().toLowerCase();
  const account=DEMO_ACCOUNTS.find(a=>a.email===normalized)||(normalized==='demo@example.com'?{...DEMO_ACCOUNTS[3],email:normalized}:null);
  return account?{...account,storeIds:[...account.storeIds],role:ROLE_POLICIES[account.roleId].label}:null;
}
export const can=(user,permission)=>Boolean(Object.hasOwn(ROLE_POLICIES,user?.roleId)&&ROLE_POLICIES[user.roleId].permissions.includes(permission));
export const canAccessStore=(user,storeId)=>Boolean(Object.hasOwn(ROLE_POLICIES,user?.roleId)&&Array.isArray(user.storeIds)&&user.storeIds.includes(storeId));
export const storeChoices=(user,stores)=>stores.map((store,index)=>({...store,index})).filter(store=>canAccessStore(user,store.id));
export function canViewSection(user,id){
  const permission={'sec-live':'camera:view','sec-hours':'timings:view','sec-report':'reports:view','sec-access':'access:view'}[id]||'analytics:view';
  return can(user,permission);
}

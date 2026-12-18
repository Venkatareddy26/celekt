import {request} from './uat/client';
export async function signIn(username,password){return request('auth/login',{method:'POST',body:{username,password,client_type:'browser'}});}
if(!document.documentElement.dataset.theme)document.documentElement.dataset.theme=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';

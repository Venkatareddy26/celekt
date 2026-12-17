

/* ---------- dates & format ---------- */
export const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
export const NOW=new Date(),TODAY=iso(NOW);
export const rh=NOW.getHours(),NOWH=rh>=21?21:Math.max(rh,12);
export const ms=s=>Date.parse(s+'T00:00:00Z');
export const addD=(s,n)=>new Date(ms(s)+n*864e5).toISOString().slice(0,10);
export const dow=s=>new Date(ms(s)).getUTCDay();
export const fmtD=(s,o={day:'numeric',month:'short'})=>new Date(ms(s)).toLocaleDateString('en-GB',{...o,timeZone:'UTC'});
export const WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
export const span=(a,b)=>{const r=[];for(let d=a;d<=b;d=addD(d,1))r.push(d);return r};
export const hLab=h=>(h%12||12)+(h<12?' AM':' PM');
export const hShort=h=>(h%12||12)+(h<12?'a':'p');
export const tLab=m=>{const h=Math.floor(m/60),mm=String(m%60).padStart(2,'0');return (h%12||12)+':'+mm+' '+(h<12?'AM':'PM')};
export const N=v=>Math.round(v).toLocaleString('en-IN');
export const P=(a,b)=>b?(a/b*100):0;
export const pf=v=>v.toFixed(1)+'%';

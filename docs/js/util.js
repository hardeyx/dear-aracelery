export const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const mq=matchMedia('(prefers-reduced-motion: reduce)'); export const calm=()=>mq.matches;
export const wait=ms=>new Promise(r=>setTimeout(r,calm()?0:ms));
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)); export const lerp=(a,b,t)=>a+(b-a)*t;
export const ease={ io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, out:t=>1-Math.pow(1-t,3), soft:t=>{const c=1.15;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);} };
/* Runs fn(0..1). If the page is hidden halfway through it simply finishes, so nothing can get stuck. */
export const tween=(ms,e,fn)=>new Promise(res=>{ if(calm()||document.hidden){ fn(1); return res(); } const t0=performance.now(); let done=false; const end=()=>{ if(!done){ done=true; fn(1); res(); } }; const f=t=>{ if(done) return; const p=clamp((t-t0)/ms); if(p>=1) return end(); fn(e(p)); requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(end,ms+400); });
export const store={ get(k){ try{ return JSON.parse(localStorage.getItem(k)); }catch{ return null; } }, set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); return true; }catch{ return false; } }, del(k){ try{ localStorage.removeItem(k); }catch{} } };

// Clementine & Figgy: loads the inline drawings, keeps them alive on screen, lets them react.
import { $$, calm } from './util.js';
const cache={}; let uid=0;
const load=n=>cache[n]??=fetch(`assets/cast/${n}.svg`).then(r=>r.ok?r.text():'').catch(()=>{ delete cache[n]; return ''; });
const seen='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('live',e.isIntersecting))):null;
export async function cast(root=document){
  await Promise.all($$('[data-char]',root).filter(e=>!e.dataset.in).map(async el=>{
    el.dataset.in=1; const svg=await load(el.dataset.char); if(!svg){ delete el.dataset.in; return; }
    el.insertAdjacentHTML('afterbegin',svg); const s=el.querySelector('svg'); s.setAttribute('aria-hidden','true'); s.style.setProperty('--d',(uid++%5)*-1.3+'s');
    if(el.dataset.hide) $$(el.dataset.hide,s).forEach(n=>n.style.display='none');
    $$('.eyes,.ear,.tail,.body,.bird',s).forEach((n,i)=>n.style.animationDelay=((uid*1.7+i*.6)%5*-1).toFixed(2)+'s');
    seen?seen.observe(el):el.classList.add('live');
  }));
}
/* eyes drift toward wherever a finger or cursor is */
export function lookAt(x,y){ if(calm()) return; for(const el of $$('.scene.is-on .live[data-char]')){ const e=el.querySelector('.eyes'); if(!e||!e.parentNode) continue; const b=el.getBoundingClientRect(); if(!b.width) continue; const dx=x-(b.left+b.width/2), dy=y-(b.top+b.height*.35), m=Math.hypot(dx,dy)||1, k=Math.min(1,m/160); let w=e.parentNode; if(!w.dataset||!w.dataset.look){ w=document.createElementNS('http://www.w3.org/2000/svg','g'); w.dataset.look=1; w.style.transition='transform .25s ease-out'; e.replaceWith(w); w.append(e); } w.style.transform=`translate(${(dx/m*5*k).toFixed(1)}px,${(dy/m*4*k).toFixed(1)}px)`; } }
export const react=(el,cls,ms=900)=>{ if(!el) return; el.classList.add(cls); setTimeout(()=>el.classList.remove(cls),ms); };
export function hop(el,x,y,{h=46,ms=620}={}){ if(!el) return Promise.resolve(); const c=el._p||[0,0]; el._p=[x,y]; const end=`translate(${x}px,${y}px)`; if(calm()){ el.style.transform=end; return Promise.resolve(); }
  const fr=[]; for(let i=0;i<=12;i++){ const t=i/12; fr.push({transform:`translate(${c[0]+(x-c[0])*t}px,${c[1]+(y-c[1])*t-Math.sin(t*Math.PI)*h}px) rotate(${Math.sin(t*Math.PI*2)*7}deg)`}); } react(el,'flutter',ms+200); const a=el.animate(fr,{duration:ms,easing:'ease-in-out'}); el.style.transform=end; return a.finished.catch(()=>{}); }

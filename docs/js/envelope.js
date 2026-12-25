// A paper flap made of six hinged strips, so it bends instead of swinging like a door.
import { $, clamp, tween, ease, wait, calm } from './util.js'; import { sfx } from './audio.js'; import { react } from './cast.js';
export function makeFlap(host,n=6){
  const strips=[]; let parent=host; host.textContent='';
  for(let i=0;i<n;i++){ const s=document.createElement('div'),f=document.createElement('div'); s.className='strip'; f.className='face'; s.style.top=i?'100%':'0'; s.style.height=i?'100%':`${100/n}%`; f.style.backgroundSize=`100% ${n*100}%`; f.style.backgroundPosition=`0 ${i/(n-1)*100}%`; s.append(f); parent.append(s); strips.push([s,f]); parent=s; }
  const set=(deg,curl=0)=>{ let sum=0; strips.forEach(([s,f],i)=>{ const a=(i?0:deg)+curl*(i/(n-1)); sum+=a; s.style.transform=`rotateX(${a.toFixed(2)}deg)`; f.classList.toggle('in',sum>90); const c=Math.cos(sum*Math.PI/180); f.style.filter=sum>90?`brightness(${(.74+.26*Math.abs(c)).toFixed(3)})`:`brightness(${(1.03-.4*(1-c)).toFixed(3)})`; }); }; set(0);
  return { set, strips };
}
export function envelope({onOpen}){
  const env=$('#env'), flapEl=$('#flap'), low=$('#sealLow'), crack=$('#crack path'), shadow=$('#flapShadow'), flap=makeFlap(flapEl);
  let c=0,deg=0,broken=false,busy=false,drag=null,up=null;
  const pose=(d,curl)=>{ deg=d; flap.set(d,curl); shadow.style.opacity=clamp(d/30)*(1-clamp((d-50)/50)); shadow.style.transform=`translateY(${Math.sin(Math.min(d,90)*Math.PI/180)*14}px)`; if(d>90) flapEl.classList.add('open'); };
  const strain=()=>{ crack.style.strokeDashoffset=1-c; pose(c*7,c*7); const j=calm()?0:Math.sin(c*60)*c*1.3; low.style.transform=`rotate(${j}deg)`; };
  function snap(){ broken=true; sfx('crack'); try{ navigator.vibrate?.(14); }catch{} crack.parentNode.style.display='none'; low.style.transform=''; low.classList.add('split'); up=document.createElement('div'); up.className='seal seal-up'; const W=env.offsetWidth,h=W*.41/6; up.style.top=(W*.292-h*5)+'px'; flap.strips[5][0].append(up); up.style.transform='translateZ(1px)';
    if(!calm()) for(let i=0;i<8;i++){ const k=document.createElement('i'); k.className='crumb'; k.style.left=`${46+Math.random()*8}%`; k.style.top=W*.375+'px'; env.append(k); const x=(Math.random()-.5)*110; k.animate([{transform:'none'},{transform:`translate(${x*.6}px,${-20-Math.random()*26}px) rotate(90deg)`,offset:.3},{transform:`translate(${x}px,${W*.5}px) rotate(300deg)`,opacity:0}],{duration:700+Math.random()*300,easing:'ease-in',fill:'forwards'}).finished.then(()=>k.remove(),()=>k.remove()); }
    const p=$('.peek-behind'), w=$('.peek-paws'), f=$('.figgy-behind'); if(!calm()){ p.animate([{transform:'none'},{transform:'translateY(-9%)',offset:.25},{transform:'translateY(106%)'}],{duration:620,easing:'ease-in',fill:'forwards'}); w.animate([{transform:'none',opacity:1},{transform:'translateY(-7%)',opacity:1,offset:.5},{transform:'translateY(1%)',opacity:0}],{duration:270,fill:'forwards'}); react(f,'flutter',900); f.animate([{transform:'none'},{transform:'translate(60%,-190%) rotate(12deg)',offset:.5},{transform:'translate(420%,-460%) rotate(20deg)'}],{duration:1500,easing:'ease-in',fill:'forwards'}); sfx('chirp'); } else [p,w,f].forEach(e=>e.style.opacity=0); }
  async function finish(){ if(busy) return; busy=true; env.classList.add('done'); if(!broken){ const s=c; await tween(420,ease.io,t=>{ c=s+(1-s)*t; strain(); sfx('rub'); }); snap(); await wait(140); }
    sfx('flap'); const from=deg; await tween(820*(1-from/260),ease.io,t=>{ const d=from+(180-from)*t; pose(d,Math.sin(t*Math.PI)*-9+(1-t)*4); }); pose(180,0); flapEl.classList.add('under'); onOpen(); }
  env.addEventListener('pointerdown',e=>{ if(busy||(e.pointerType==='mouse'&&e.button)) return; drag={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,d:0,y0:null,d0:0}; try{ env.setPointerCapture(e.pointerId); }catch{} });
  env.addEventListener('pointermove',e=>{ if(!drag||busy) return; const s=Math.hypot(e.clientX-drag.lx,e.clientY-drag.ly); if(s<1.5) return; drag.lx=e.clientX; drag.ly=e.clientY; drag.d+=s; const W=env.offsetWidth; sfx('rub');
    if(!broken){ c=clamp(c+s/(W*.62)); strain(); if(c>=1){ snap(); drag.y0=e.clientY; drag.d0=drag.d; } }
    else { const pull=Math.max((drag.y0??e.clientY)-e.clientY,(drag.d-drag.d0)*.55); if(drag.y0==null){ drag.y0=e.clientY; drag.d0=drag.d; } const d=clamp(7+pull/(W*.5)*125,7,150); if(d>deg) pose(d,6+Math.sin(clamp(d/150)*Math.PI)*8); if(d>=118) finish(); } });
  const end=()=>{ if(!drag||busy) return; const tap=drag.d<7; drag=null; if(tap||broken) return finish(); const c0=c; if(c>.04) tween(260,ease.out,t=>{ if(drag||busy) return; pose(c0*7*(1-t),c0*7*(1-t)); low.style.transform=''; }); };
  env.addEventListener('pointerup',end); env.addEventListener('pointercancel',end); env.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); finish(); } }); env.addEventListener('click',e=>{ if(e.detail===0) finish(); }); $('#tapOpen').addEventListener('click',finish);
  return { finish };
}

import { calm } from './util.js';
// Soft painted flakes. Sleeps while she reads, and whenever the page is hidden.
export function snow(cv){
  const c=cv.getContext('2d'); let W,H,D,fl=[],amt=0,want=1,raf=0,last=0;
  const size=()=>{ D=Math.min(2,devicePixelRatio||1); const w=innerWidth,h=innerHeight; if(w===W&&Math.abs(h-H)<130&&fl.length) return; W=w;H=h; cv.width=W*D; cv.height=H*D; c.setTransform(D,0,0,D,0,0); fl=Array.from({length:Math.min(90,Math.round(W*H/7600))},()=>({x:Math.random()*W,y:Math.random()*H,r:.8+Math.random()**2*3.1,p:Math.random()*7,s:.5+Math.random()*.6})); if(calm()) draw(0); };
  const draw=dt=>{ c.clearRect(0,0,W,H); c.fillStyle='#FBF6EA'; for(const f of fl){ f.y+=(9+f.r*8.5)*f.s*dt; f.p+=dt*.6; f.x+=Math.sin(f.p)*6*dt; if(f.y>H+6){ f.y=-6; f.x=Math.random()*W; } c.globalAlpha=(.35+f.r*.15)*amt; c.beginPath(); c.ellipse(f.x,f.y,f.r,f.r*.88,f.p,0,7); c.fill(); } };
  const tick=t=>{ const dt=Math.min(.05,(t-last)/1000||0); last=t; amt+=(want-amt)*Math.min(1,dt*2.2); draw(dt); if(want||amt>.02) raf=requestAnimationFrame(tick); else { raf=0; c.clearRect(0,0,W,H); } };
  const go=()=>{ if(calm()){ amt=want; draw(0); return; } if(!raf&&!document.hidden){ last=performance.now(); raf=requestAnimationFrame(tick); } };
  addEventListener('resize',size); document.addEventListener('visibilitychange',()=>{ if(document.hidden){ cancelAnimationFrame(raf); raf=0; } else if(want) go(); }); size(); go();
  return v=>{ want=v; go(); };
}

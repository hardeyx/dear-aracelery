import { $, tween, ease, wait, calm, clamp } from './util.js'; import { sfx } from './audio.js';
const vh=()=>innerHeight;
export function card(){
  const stage=$('#cardStage'), rig=$('#rig'), cover=$('#cardCover'), inside=$('#cardInside'), leaf=$('#leaf'), shade=$('.cover-shade'), hint=$('#cardHint'); let opened=false,busy=false;
  const closed=()=>{ const lw=rig.offsetWidth, lh=lw*1.3667, crease=parseFloat(getComputedStyle(rig).paddingTop), s=Math.min(1,(vh()-150)/lh,(innerWidth*.84)/lw); return { s, y:(vh()-lh*s)/2-14-crease, w:lw*s, h:lh*s, top:(vh()-lh*s)/2-14 }; };
  const place=()=>{ if(!opened&&!busy&&!stage.hidden){ const c=closed(); rig.style.transform=`translateY(${c.y}px) scale(${c.s})`; } };
  addEventListener('resize',place);
  /* the card slides up out of the envelope while the envelope sinks away, then the real card takes over in the same spot */
  async function emerge(){ const env=$('#env'), img=$('#envCard'), wrap=$('.env-wrap'), er=env.getBoundingClientRect(); rig.classList.add('closed'); stage.hidden=false; stage.style.cssText='position:absolute;inset:0;visibility:hidden'; const c=closed(); const w=er.width*.8, h=w*1.3667, rise=er.width*.05+h+6, sink=c.top+c.h/2-h/2-(er.top+er.width*.05-rise); 
    $('.env-text').animate([{opacity:1},{opacity:0}],{duration:calm()?1:350,fill:'forwards'}); $('.env-text').inert=true; sfx('slide');
    await tween(1250,ease.io,t=>{ img.style.transform=`translateY(${-rise*t}px)`; wrap.style.transform=`translateY(${sink*t}px)`; });
    stage.style.cssText=''; const k0=w/c.w; rig.style.transform=`translateY(${c.y+(c.h-h)/2}px) scale(${c.s*k0})`; $('#envStage').style.cssText='position:absolute;inset:0;pointer-events:none'; img.style.visibility='hidden';
    await tween(620,ease.out,t=>{ const k=k0+(1-k0)*t; rig.style.transform=`translateY(${c.y+c.h*(1-k)/2}px) scale(${c.s*k})`; wrap.style.transform=`translateY(${sink+vh()*.9*t}px) rotate(${4*t}deg)`; }); $('#envStage').hidden=true; place(); cover.focus({preventScroll:true}); }
  function showOpen(){ opened=true; rig.classList.remove('closed'); rig.style.transform=''; cover.style.transform='rotateX(180deg)'; cover.classList.add('past'); cover.tabIndex=-1; cover.setAttribute('aria-hidden','true'); hint.hidden=true; inside.style.clipPath=''; $('#envStage').hidden=true; stage.hidden=false; document.body.dataset.scene='letter'; }
  async function open(){ if(opened||busy) return; busy=true; hint.style.opacity=0; const c=closed(), lh=cover.offsetHeight, full=inside.offsetHeight, extra=full-lh; document.dispatchEvent(new CustomEvent('letter-opening')); rig.classList.remove('closed'); inside.style.clipPath=`inset(0 -40px ${Math.max(0,extra)}px -40px)`; sfx('card');
    await tween(1500,ease.io,t=>{ const a=180*t; rig.style.transform=`translateY(${c.y*(1-t)}px) scale(${c.s+(1-c.s)*t})`; cover.style.transform=`rotateX(${a}deg)`; cover.classList.toggle('past',a>90); shade.style.opacity=(a<90?a/90*.5:(1-(a-90)/90)*.42).toFixed(3); });
    if(extra>8&&!calm()){ const cl=inside.cloneNode(true); cl.removeAttribute('id'); cl.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id')); cl.style.clipPath=''; cl.style.top=-lh+'px'; leaf.replaceChildren(cl); leaf.style.cssText=`display:block;top:calc(var(--crease) + ${lh}px);height:${extra}px`; sfx('fold'); await tween(760,ease.out,t=>{ leaf.style.transform=`rotateX(${-94*(1-t)}deg)`; leaf.style.filter=`brightness(${.62+.38*t})`; }); leaf.style.display='none'; leaf.replaceChildren(); }
    showOpen(); busy=false; $('#letter').focus({preventScroll:true}); if(location.hash!=='#letter') history.replaceState(null,'','#letter'); }
  cover.addEventListener('click',open);
  return { emerge, open, showOpen, place, get opened(){ return opened; } };
}

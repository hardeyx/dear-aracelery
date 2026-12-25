// A tiny drawing kit. Shapes are written as ordinary SVG paths; the brush() pass
// (run in a real browser, see build-cast.mjs) turns each outline into an uneven,
// tapering brush-pen stroke so nothing ends up looking like a uniform vector line.
export const INK = '#2f2420';
export const C = {
  cream:'#F5EBDD', snow:'#FAF8F3', red:'#A83232', redD:'#862525', green:'#3F5D47', greenD:'#2C4334',
  greenL:'#6E8B6B', gold:'#C6A66B', goldL:'#E2C68A', ink:INK, orange:'#DB8B47', orangeD:'#B5612B',
  bib:'#FBF1E0', pink:'#D7907F', nose:'#9C473F', brown:'#8C674B', brownD:'#64462F', breast:'#BC4B2F',
  beak:'#DDA94A', kraft:'#C9A77C', wood:'#8A5E3F', grey:'#8B8F8C', greyD:'#5F6664'
};
export class G {
  constructor(name='', origin=null, tf=''){ this.t='g'; this.name=name; this.origin=origin; this.tf=tf; this.k=[]; }
  fill(d,c,o={}){ this.k.push({t:'f',d,c,...o}); return this; }
  ink(d,w=5,o={}){ this.k.push({t:'i',d,w,...o}); return this; }
  s(d,c,w=5,o={}){ return this.fill(d,c,o).ink(d,w,o.inkc?{c:o.inkc}:{}); }
  dot(x,y,rx,ry=rx,c=INK,o={}){ return this.fill(ell(x,y,rx,ry),c,{noshift:true,...o}); }
  raw(svg){ this.k.push({t:'r',svg}); return this; }
  g(name,origin,fn,tf=''){ const g=new G(name,origin,tf); fn(g); this.k.push(g); return this; }
}
export const ell=(x,y,rx,ry=rx)=>`M${x-rx},${y} C${x-rx},${y-ry*.56} ${x-rx*.56},${y-ry} ${x},${y-ry} C${x+rx*.56},${y-ry} ${x+rx},${y-ry*.56} ${x+rx},${y} C${x+rx},${y+ry*.56} ${x+rx*.56},${y+ry} ${x},${y+ry} C${x-rx*.56},${y+ry} ${x-rx},${y+ry*.56} ${x-rx},${y}Z`;

// Runs inside the page: G tree -> svg markup with brushed ink.
export function brushInPage({tree, seed=1, INK, mode='color', paper='#FBF4E6'}){
  const NS='http://www.w3.org/2000/svg';
  const probe=document.createElementNS(NS,'path'); const host=document.createElementNS(NS,'svg'); host.append(probe); document.body.append(host);
  let s=seed*9301+49297; const rnd=()=>{ s=(s*9301+49297)%233280; return s/233280; };
  const noise1=()=>{ const v=Array.from({length:64},rnd); return x=>{ const i=Math.floor(x),f=x-i,u=f*f*(3-2*f); return v[((i%64)+64)%64]*(1-u)+v[(((i+1)%64)+64)%64]*u; }; };
  const n=x=>(Math.round(x*10)/10);
  const brushSub=(d,w)=>{
    probe.setAttribute('d',d); const len=probe.getTotalLength(); if(len<1) return '';
    const closed=/z\s*$/i.test(d.trim()); const step=Math.max(5,Math.min(12,len/12)); const N=Math.max(5,Math.round(len/step));
    const nw=noise1(), nx=noise1(), ny=noise1(); const L=[],R=[]; const pts=[];
    for(let i=0;i<=N;i++){ const p=probe.getPointAtLength(len*i/N); pts.push([p.x,p.y]); }
    for(let i=0;i<=N;i++){
      const t=i/N, at=len*t; let a,b;
      if(closed){ a=pts[(i-1+N)%N]; b=pts[(i+1)%N]; } else { a=pts[Math.max(0,i-1)]; b=pts[Math.min(N,i+1)]; }
      let dx=b[0]-a[0], dy=b[1]-a[1]; const m=Math.hypot(dx,dy)||1; dx/=m; dy/=m;
      const wrap=closed?Math.min(1,Math.min(t,1-t)*10):1; // noise fades to a common value at the seam
      const nz=(f,k)=>{ const v=f(at/k); return v*wrap+.5*(1-wrap); };
      const press=.62+.5*nz(nw,34), dir=.84+.3*Math.abs(dx*.72+dy*-.69);
      let hw=w*.5*press*dir; if(!closed) hw*=Math.min(1,.28+Math.min(t,1-t)*len/(w*2.4));
      const jx=(nz(nx,26)-.5)*1.5, jy=(nz(ny,26)-.5)*1.5; const x=pts[i][0]+jx, y=pts[i][1]+jy;
      L.push([x-dy*hw,y+dx*hw]); R.push([x+dy*hw,y-dx*hw]);
    }
    const smooth=(a,start)=>{ let o=start?`M${n(a[0][0])},${n(a[0][1])}`:`L${n(a[0][0])},${n(a[0][1])}`; for(let i=1;i<a.length-1;i++){ const mx=(a[i][0]+a[i+1][0])/2,my=(a[i][1]+a[i+1][1])/2; o+=`Q${n(a[i][0])},${n(a[i][1])} ${n(mx)},${n(my)}`; } const e=a[a.length-1]; return o+`L${n(e[0])},${n(e[1])}`; };
    if(closed) return smooth(L,true)+'Z'+smooth(R.slice().reverse(),true)+'Z';
    return smooth(L,true)+smooth(R.slice().reverse(),false)+'Z';
  };
  const brush=(d,w)=>d.split(/(?=M)/).filter(x=>x.trim()).map(x=>brushSub(x,w)).join('');
  const out=g=>{
    let o=''; for(const k of g.k){
      if(k.t==='f'){ const c=mode==='ink'&&!k.keep?(k.c===INK?INK:paper):k.c; o+=`<path d="${k.d}" fill="${c}"${k.noshift?'':' transform="translate(1.7 1.3)"'}${k.o&&mode!=='ink'?` opacity="${k.o}"`:''}${mode==='ink'&&k.o?' opacity="0"':''}/>`; }
      else if(k.t==='i') o+=`<path d="${brush(k.d,k.w)}" fill="${k.c||INK}" fill-rule="nonzero"/>`;
      else if(k.t==='r') o+=k.svg;
      else o+=`<g${k.name?` class="${k.name}"`:''}${k.tf?` transform="${k.tf}"`:''}${k.origin?` style="transform-origin:${k.origin[0]}px ${k.origin[1]}px"`:''}>${out(k)}</g>`;
    } return o; };
  const res=out(tree); host.remove(); return res;
}

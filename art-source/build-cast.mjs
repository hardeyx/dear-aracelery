// Brushes every character pose and writes one SVG per pose to docs/assets/cast (parts carry class names so they can move).
import { chromium } from 'playwright'; import fs from 'fs';
import { CAST } from './cast.mjs'; import { brushInPage, INK } from './ink.mjs';
const br=await chromium.launch(); const p=await br.newPage(); await p.setContent('<body></body>');
fs.mkdirSync('../docs/assets/cast',{recursive:true}); let i=3, kb=0;
for(const [k,v] of Object.entries(CAST)){ const svg=await p.evaluate(brushInPage,{tree:JSON.parse(JSON.stringify(v.g())),seed:i++,INK}); const f=`../docs/assets/cast/${k}.svg`; fs.writeFileSync(f,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v.vb}">${svg}</svg>\n`); kb+=fs.statSync(f).size/1024; }
await br.close(); console.log(i-3,'poses',Math.round(kb)+'KB');

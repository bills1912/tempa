const fs=require('fs'),path=require('path');
require(path.resolve('public/js/data-other.js'));require(path.resolve('public/js/sim-core.js'));
const src=fs.readFileSync('public/js/workers/js-worker.js','utf8');
// jalankan worker di sandbox sederhana
function runJS(code,tests){return new Promise(res=>{const self={postMessage:(m)=>res(m.result)};const fn=new Function('self','performance','importScripts',src+'\nreturn self.onmessage;');const on=fn(self,performance,()=>{});on({data:{type:'run',code,tests}});});}
(async()=>{let bad=0;
for(const c of globalThis.TEMPA_OTHER){
 if(c.lang==='javascript'&&!c.sim){
  const r=await runJS(c.ref,c.tests); const f=r.tests.filter(t=>!t.ok);
  const st=await runJS(c.starter,c.tests);
  if(r.error||f.length)bad++;
  console.log((r.error||f.length)?'XX':'OK',c.id,`${r.tests.length-f.length}/${r.tests.length}`,r.error||'',JSON.stringify(f),'lint',JSON.stringify(r.lint),'| starter',st.tests.filter(t=>t.ok).length,st.error||'');
 }
 if(c.sim){const S=globalThis.TempaSim;const ctrl=new Function(c.ref+';return control;')();const runs=S.LEVELS[c.sim].seeds.map(sd=>S.simulate(c.sim,ctrl,sd));const g=S.grade(c.sim,runs);const f=g.filter(t=>!t.ok);
  const sc=new Function(c.starter+';return control;')();const sg=S.grade(c.sim,S.LEVELS[c.sim].seeds.map(sd=>S.simulate(c.sim,sc,sd)));
  if(f.length)bad++;console.log(f.length?'XX':'OK',c.id,`${g.length-f.length}/${g.length}`,JSON.stringify(f),'| starter',sg.filter(t=>t.ok).length+'/'+sg.length);}
}
console.log('BAD',bad);})();

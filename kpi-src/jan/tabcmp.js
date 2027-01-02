const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const out={};
const TABS=['db','tq','fun','sst','day','th','hv','cb','gk','tb','plan','cmp','tocs','bb','cust','settings'];
for(const f of ['dbg_old','dbg']){const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///tmp/'+f+'.html');await p.waitForTimeout(4000);
  if(f==='dbg')await p.evaluate(()=>__dbg("setView('2026-12');render()"));await p.waitForTimeout(500);
  const o={};for(const t of TABS){o[t]=await p.evaluate(t=>__dbg("ui.tab='"+t+"';render();var v=document.getElementById('view');var c=v.cloneNode(true);c.querySelectorAll('.rp-viewbar').forEach(function(x){x.remove()});c.innerHTML"),t);}
  o.errs=errs;out[f]=o;await p.close()}
const A=out.dbg_old,B=out.dbg;for(const t of TABS){const x=A[t],y=B[t];if(x===y){console.log(t,'SAME',x.length);continue}let i=0;while(i<x.length&&x[i]===y[i])i++;console.log(t,'DIFF',x.length,y.length,'\n  old:',x.slice(Math.max(0,i-150),i+200).replace(/\s+/g,' '),'\n  new:',y.slice(Math.max(0,i-150),i+200).replace(/\s+/g,' '))}
console.log('errs old',A.errs,'new',B.errs);await b.close()})();

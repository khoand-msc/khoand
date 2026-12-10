const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file:///tmp/dbg.html');await p.waitForTimeout(2500);
await p.evaluate(()=>__dbg("ui.tab='tocs';ui.tocsD='';render()"));await p.waitForTimeout(400);
console.log(await p.evaluate(()=>__dbg("[].map.call(document.querySelectorAll('.tcT'),t=>[1,2,3,4].map(i=>t.rows[i]?t.rows[i].innerText.replace(/\\s+/g,' '):'').join('\\n')).join('\\n==\\n')")));
console.log(await p.evaluate(()=>__dbg("document.getElementById('tc1').innerText.slice(0,600)")));
console.log('errs',errs);await b.close()})();

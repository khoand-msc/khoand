const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file:///tmp/dbg.html');await p.waitForTimeout(2500);
await p.evaluate(()=>__dbg("ui.tab='tb';render()"));await p.waitForTimeout(400);
console.log(await p.evaluate(()=>__dbg("var t=document.querySelector('#tb1 table')||document.querySelector('.rp-sec table');t?[1,2,3,4].map(i=>t.rows[i]?t.rows[i].innerText.replace(/\\s+/g,' '):'').join('\\n'):'NA'")));
console.log('errs',errs);await b.close()})();

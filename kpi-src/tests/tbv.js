const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file:///tmp/dbg.html');await p.waitForTimeout(2500);
await p.evaluate(()=>__dbg("ui.tab='tb';render()"));await p.waitForTimeout(500);
console.log((await p.evaluate(()=>__dbg("document.getElementById('view').innerText"))).slice(0,6000));console.log('errs',errs);await b.close()})();

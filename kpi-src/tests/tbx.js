const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1900,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file:///tmp/dbg.html');await p.waitForTimeout(2500);
await p.evaluate(()=>__dbg("ui.tab='tb';ui.rpFocus='tbex';render()"));await p.waitForTimeout(500);await p.click('[data-rpexp="tbex|1"]').catch(()=>{});await p.waitForTimeout(300);
const t=await p.$('#tbex .rp-tw table');const bb=await t.boundingBox();console.log('table width',bb.width);await t.screenshot({path:'/tmp/tbx.png'});
console.log(await p.evaluate(()=>__dbg("var t=document.querySelector('#tbex .rp-tw table');[0,1,2].map(i=>[].map.call(t.rows[i].cells,c=>(c.colSpan>1?c.colSpan+':':'')+c.innerText.replace(/\\s+/g,' ').slice(0,18)).join(' | ')).join('\\n')")));
console.log('errs',errs);await b.close()})();

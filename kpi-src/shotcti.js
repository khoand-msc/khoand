const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file:///tmp/dbg.html');await p.waitForTimeout(2500);
await p.evaluate(()=>__dbg("ui.tab='cti';render();"));await p.waitForTimeout(800);
await p.evaluate(()=>{var b=[...document.querySelectorAll('[data-ctirep]')].find(x=>/Nghĩa/.test(x.textContent));b&&b.click()});await p.waitForTimeout(600);
await p.screenshot({path:'/tmp/cti.png',fullPage:true});console.log(errs);await b.close()})();

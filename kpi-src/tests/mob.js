const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+(process.argv[2]||'/tmp/dbg.html'));await p.waitForTimeout(2500);
await p.evaluate(()=>__dbg("ui.tab='cust';render()"));await p.waitForTimeout(400);
const y=await p.evaluate(()=>{var t=document.querySelector('.c360');return t?t.getBoundingClientRect().top+window.scrollY:0});await p.evaluate(y=>window.scrollTo(0,y-10),y);await p.waitForTimeout(200);
await p.screenshot({path:(process.argv[3]||'/tmp/mob1.png')});
await p.evaluate(()=>{var b=document.querySelector('[data-cfopen]');b&&b.click()});await p.waitForTimeout(400);
const y2=await p.evaluate(()=>{var t=document.querySelector('tr.cdet');return t?t.getBoundingClientRect().top+window.scrollY:0});await p.evaluate(y=>window.scrollTo(0,y-80),y2);await p.waitForTimeout(200);
await p.screenshot({path:(process.argv[4]||'/tmp/mob2.png')});
console.log('errs',errs);await b.close()})();

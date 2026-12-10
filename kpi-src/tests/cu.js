const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file:///tmp/dbg.html');await p.waitForTimeout(2500);
await p.evaluate(()=>__dbg("ui.tab='cust';render()"));await p.waitForTimeout(400);
console.log(await p.evaluate(()=>__dbg("[].map.call(document.querySelectorAll('[data-cft12]'),b=>b.innerText).join(' | ')")));
console.log(await p.evaluate(()=>__dbg("[].map.call(document.querySelectorAll('tr.crow'),r=>r.innerText.replace(/\\s+/g,' ')).slice(0,4).join('\\n')")));
await p.click('[data-cft12="txno"]');await p.waitForTimeout(300);console.log('txno rows',await p.evaluate(()=>__dbg("CUSTLIST.length+' '+CUSTLIST.slice(0,3).map(function(x){return x.code+x.ch}).join(',')")));
await p.click('[data-cft12="tvok"]');await p.waitForTimeout(300);console.log('tvok',await p.evaluate(()=>__dbg("CUSTLIST.length")));
await p.screenshot({path:'/tmp/cu.png',clip:{x:0,y:150,width:1400,height:850}});
await p.evaluate(()=>__dbg("setView('2026-11');ui.tab='cust';render()"));await p.waitForTimeout(300);console.log('T11 t12 btn',await p.evaluate(()=>__dbg("document.querySelectorAll('[data-cft12]').length")));
console.log('errs',errs);await b.close()})();

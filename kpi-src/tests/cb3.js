const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file:///tmp/dbg.html');await p.waitForTimeout(2500);
await p.evaluate(()=>__dbg("ui.tab='cb';ui.cbG='all';render()"));await p.waitForTimeout(300);await p.click('[data-rpexp="cb|1"]');await p.waitForTimeout(300);
console.log(await p.evaluate(()=>__dbg("[].map.call(document.querySelectorAll('#cb1 tr'),r=>r.innerText.replace(/\\s+/g,' ')).join('\\n')")));
console.log(await p.evaluate(()=>__dbg("[].map.call(document.querySelectorAll('.rp-cbs'),r=>r.innerText.replace(/\\s+/g,' ')).join(' | ')")));
const r=await p.$('[data-rpx^="cb|"][data-rpx$=".13"],button[data-cbrep="SM-FM-10KF0990.13"]');console.log('detail btn',!!r);
await p.evaluate(()=>__dbg("ui.tab='th';render()"));await p.evaluate(()=>__dbg("ui.tab='cb';render()"));
await p.evaluate(()=>__dbg("setView('2026-11');ui.tab='cb';render()"));await p.waitForTimeout(300);console.log('T11',(await p.evaluate(()=>__dbg("document.querySelector('#cb1 tr.tot')?document.querySelector('#cb1 tr.tot').innerText:[].map.call(document.querySelectorAll('#cb1 tr'),r=>r.innerText).slice(2,3).join('')"))).replace(/\s+/g,' '));
console.log('errs',errs);await b.close()})();

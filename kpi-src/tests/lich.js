const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file:///tmp/dbg.html');await p.waitForTimeout(2500);
const go=async(fr)=>{await p.evaluate(fr=>__dbg("STATE.lich.fr='"+fr+"';ui.tab='tocs';ui.tocsD='';render()"),fr);await p.waitForTimeout(300);return (await p.evaluate(()=>__dbg("var s=document.getElementById('tcl');s?s.innerText:'NO'")))};
let t=await go('2026-12-08');console.log(t.split('\n').slice(0,22).join('\n'));
t=await go('2026-12-01');console.log('---- test from 01/12');console.log(t.split('\n').filter(l=>/TỔNG|Team|KH/.test(l)).slice(0,14).join('\n'));
await p.click('[data-rpexp="lich|1"]');await p.waitForTimeout(300);await p.click('[data-rpx="lichD|SM-FM-10KF0990.03"]');await p.waitForTimeout(300);
t=await p.evaluate(()=>__dbg("[].map.call(document.querySelectorAll('tr[data-lcr=\"SM-FM-10KF0990.03\"]'),r=>r.innerText.replace(/\\s+/g,' ')).slice(0,10).join('\\n')"));console.log(t);
const nav=await p.evaluate(()=>__dbg("[].map.call(document.querySelectorAll('[data-tab=tocs],[data-nav=tocs]'),x=>x.innerText).join('|')"));console.log('nav',nav);
const el=await p.$('#tcl');await el.screenshot({path:'/tmp/lich.png'});
console.log('errs',errs);await b.close()})();

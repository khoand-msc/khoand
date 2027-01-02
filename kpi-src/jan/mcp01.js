var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('/home/claude/kpi/engine.js','utf8')+';global.KPI=KPI');
var st=JSON.parse(fs.readFileSync('/home/claude/kpi/state_live.json','utf8'));
var wb=XLSX.read(fs.readFileSync(process.argv[2]),{type:'buffer'}),R=null;wb.SheetNames.forEach(function(s){var r=XLSX.utils.sheet_to_json(wb.Sheets[s],{header:1,raw:true,defval:null});if(!R&&KPI.detectType(r)==='mcp')R=r});if(!R)throw 'not mcp';
var old=st.mcp,nm=KPI.parseMCP(R),CUT=process.argv[4]||'2026-12-25';var all=nm.outlets.concat(nm.nw||[]);nm.outlets=all.filter(function(o){return!(o[10]&&o[10]>CUT)});nm.nw=all.filter(function(o){return o[10]&&o[10]>CUT});nm.excl=nm.nw.map(function(o){return[o[0],o[1],o[2],o[10],o[4]]});nm.cut=CUT;console.log('cut',nm.cut,'locked',nm.outlets.length,'nw',nm.nw.length,'old',old.outlets.length);
var O={},N={};old.outlets.forEach(function(o){O[o[0]]=o});nm.outlets.forEach(function(o){N[o[0]]=o});
var add=[],del=[],mv=[],ch=[];for(var k in N){if(!O[k])add.push(N[k]);else{if(O[k][1]!==N[k][1])mv.push([k,N[k][2],O[k][1].slice(-2),N[k][1].slice(-2)]);else if(O[k][5]!==N[k][5]||O[k][6]!==N[k][6]||O[k][4]!==N[k][4])ch.push([k,N[k][2],N[k][1].slice(-2),O[k][4]+'/'+O[k][5]+'/'+O[k][6],N[k][4]+'/'+N[k][5]+'/'+N[k][6]])}}for(var k2 in O)if(!N[k2])del.push(O[k2]);
var per={};function P(p){return per[p]||(per[p]={o0:0,o1:0,n0:0,n1:0,c0:0,c1:0,cn0:0,cn1:0})}
old.outlets.forEach(function(o){var x=P(o[1]);if(o[4]==='OFF'){x.o0++;x.c0+=o[5]}else{x.n0++;x.cn0+=o[5]}});nm.outlets.forEach(function(o){var x=P(o[1]);if(o[4]==='OFF'){x.o1++;x.c1+=o[5]}else{x.n1++;x.cn1+=o[5]}});
console.log('pos OFF old→new (call) | ON old→new (call)');Object.keys(per).sort().forEach(function(p){var x=per[p];console.log(p.slice(-2),x.o0+'→'+x.o1,'('+x.c0+'→'+x.c1+')','|',x.n0+'→'+x.n1,'('+x.cn0+'→'+x.cn1+')')});
console.log('add',add.length,JSON.stringify(add.map(function(o){return[o[0],o[2],o[1].slice(-2),o[4],o[10]]})));
console.log('del',del.length,JSON.stringify(del.map(function(o){return[o[0],o[2],o[1].slice(-2),o[4]]})));
console.log('move',mv.length,JSON.stringify(mv));console.log('change',ch.length,JSON.stringify(ch.slice(0,40)));
console.log('nw',JSON.stringify(nm.nw.map(function(o){return[o[0],o[2],o[1].slice(-2),o[4],o[10]]})));
st.mcp=nm;st.files.mcp={name:process.argv[3],at:new Date().toISOString()};
fs.writeFileSync('/home/claude/kpi/state_live.json',JSON.stringify(st));

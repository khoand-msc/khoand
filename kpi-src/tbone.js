var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('/home/claude/kpi/engine.js','utf8')+';global.KPI=KPI');
function rd(f){var wb=XLSX.read(fs.readFileSync(f),{type:'buffer'});return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:null})}
var out={};process.argv.slice(2).forEach(function(f){var R=rd(f),t=KPI.detectType(R),r=t==='tbbh'?KPI.parseTbbh(R):KPI.parseTbdk(R);var c={};r.list.forEach(function(x){c[x[1].slice(-2)]=(c[x[1].slice(-2)]||0)+1});console.log(f.split('/').pop(),t,r.list.length,r.to||'',JSON.stringify(c));out[f.split('/').pop()]={t:t,r:r}});
fs.writeFileSync('/tmp/tb0712.json',JSON.stringify(out));

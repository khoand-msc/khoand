var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('engine.js','utf8')+';global.KPI=KPI');
var A='/mnt/user-data/attachments/da3bdc4d-66f8-5dcc-8ef2-2257538b89eb/';
function rd(f){var wb=XLSX.read(fs.readFileSync(A+f),{type:'buffer'});return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:null})}
var out={bh:[],dk:[]},to='';
process.argv.slice(2).forEach(function(f){var R=rd(f),t=KPI.detectType(R),r=/BoHinh/.test(f)?KPI.parseTbbh(R):KPI.parseTbdk(R);var c={};r.list.forEach(function(x){c[x[1].slice(-2)]=(c[x[1].slice(-2)]||0)+1});console.log(f.slice(0,40),t,r.list.length,r.to||'',JSON.stringify(c));if(/BoHinh/.test(f)){out.bh=out.bh.concat(r.list);if(r.to>to)to=r.to}else out.dk=out.dk.concat(r.list)});
out.to=to;fs.writeFileSync('/tmp/tbm2.json',JSON.stringify(out));

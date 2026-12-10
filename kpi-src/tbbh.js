var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('engine.js','utf8')+';global.KPI=KPI');
var st=JSON.parse(fs.readFileSync('state_raw.txt','utf8'));var A='/mnt/user-data/attachments/da3bdc4d-66f8-5dcc-8ef2-2257538b89eb/';
var files=process.argv.slice(2),all=[],to='',per={};
files.forEach(function(f){var wb=XLSX.read(fs.readFileSync(A+f),{type:'buffer'});var rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:null});
  console.log(f,KPI.detectType?KPI.detectType(rows):'');var r=KPI.parseTbbh(rows);var c={};r.list.forEach(function(x){c[x[1]]=(c[x[1]]||0)+1});per[f]=c;console.log(f,r.list.length,r.to,JSON.stringify(c));all=all.concat(r.list);if(r.to>to)to=r.to});
var old=st.tbbh.list,oc={};old.forEach(function(x){oc[x[1]]=(oc[x[1]]||0)+1});console.log('old',old.length,st.tbbh.to,JSON.stringify(oc));
fs.writeFileSync('/tmp/tbbh_new.json',JSON.stringify({list:all,to:to}));

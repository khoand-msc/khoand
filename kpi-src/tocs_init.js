var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('engine.js','utf8')+';global.KPI=KPI');
var st=JSON.parse(fs.readFileSync('state_live.json','utf8'));st.tocs={m:{},sku:{},nm:{}};
process.argv.slice(2).forEach(function(f){var wb=XLSX.read(fs.readFileSync(f),{type:'buffer'});var r=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:null});var tc=KPI.parseTocs(r);
 st.tocs.m[tc.month]={to:tc.to,list:tc.list};Object.assign(st.tocs.sku,tc.sku);Object.assign(st.tocs.nm,tc.nm);var q=0,s=0,fq=0;tc.list.forEach(function(x){q+=x[3];s+=x[4];fq+=x[5]});console.log(f.slice(-30),tc.month,tc.to,tc.list.length,'KH',new Set(tc.list.filter(function(x){return x[3]>0}).map(function(x){return x[0]})).size,'cases',q.toFixed(2),'sales',s,'free',fq.toFixed(2))});
fs.writeFileSync('state_live.json',JSON.stringify(st));

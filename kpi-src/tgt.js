var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('engine.js','utf8')+';global.KPI=KPI');
var st=JSON.parse(fs.readFileSync('state_live.json','utf8'));
var wb=XLSX.read(fs.readFileSync(process.argv[2]),{type:'buffer'}),T=null;wb.SheetNames.forEach(function(s){var r=XLSX.utils.sheet_to_json(wb.Sheets[s],{header:1,raw:true,defval:null});console.log(s,KPI.detectType(r));if(!T&&KPI.detectType(r)==='target')T=KPI.parseTarget(r)});
fs.writeFileSync('/tmp/tgt_new.json',JSON.stringify(T));
var o=st.target.pos,n=T.pos,O=st.target0.pos,so=0,sn=0,s0=0;Object.keys(n).concat(Object.keys(o)).filter(function(v,i,a){return a.indexOf(v)===i}).sort().forEach(function(p){var a=o[p]?o[p].target:0,b=n[p]?n[p].target:0,z=O[p]?O[p].target:0;so+=a;sn+=b;s0+=z;console.log(p.slice(-2),(n[p]||o[p]).name,(z/1e6).toFixed(1),(a/1e6).toFixed(1),(b/1e6).toFixed(1),((b-a)/1e6).toFixed(1))});console.log('TOTAL',(s0/1e6).toFixed(1),(so/1e6).toFixed(1),(sn/1e6).toFixed(1),T.month,Object.keys(T));

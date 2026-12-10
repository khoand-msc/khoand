var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('engine.js','utf8')+';global.KPI=KPI');
var st=JSON.parse(fs.readFileSync('state_live.json','utf8'));var wb=XLSX.read(fs.readFileSync(process.argv[2]),{type:'buffer'});var R=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:null});
console.log(KPI.detectType(R));var c=KPI.parseCap(R);fs.writeFileSync('/tmp/cap_new.json',JSON.stringify(c));
var o=st.cap;console.log('std same',JSON.stringify(o.std)===JSON.stringify(c.std),c.std.join(','),'KH',Object.keys(o.kh).length,Object.keys(c.kh).length);

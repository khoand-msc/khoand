var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('/home/claude/kpi/engine.js','utf8')+';global.KPI=KPI');
var f=process.argv[2],wb=XLSX.read(fs.readFileSync(f),{type:'buffer'}),R=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:null});
var t=KPI.detectType(R);console.log('type',t,'rows',R.length);if(t!=='combo')process.exit(1);
var r=KPI.parseCombo(R);fs.writeFileSync('/tmp/combo_new.json',JSON.stringify(r));console.log('keys',Object.keys(r),'list',r.list.length,'sample',JSON.stringify(r.list[0]));

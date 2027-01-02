var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('/home/claude/kpi/engine.js','utf8')+';global.KPI=KPI');
var st=JSON.parse(fs.readFileSync('/home/claude/kpi/state_live.json','utf8'));
var wb=XLSX.read(fs.readFileSync(process.argv[2]),{type:'buffer'}),r=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:null});
var H=r[0],di=H.indexOf('ORDER_DT');r=r.map(function(x,i){if(!i||x[di]==null)return x;var y=x.slice();var d=typeof y[di]==='number'?y[di]+31:y[di];y[di]=d;return y});
var S=KPI.computeSales(r,st.mcp);console.log(S.from,S.to,S.cv);var s2=Object.assign({},st,{sales:S});var M=KPI.buildModel(s2);
console.log('cv',M.rules.cv,'wd',M.total);M.reps.slice(0,4).forEach(function(x){var k=x.k;console.log(x.short,Math.round(k.turnover.a/1e6),Math.round(k.turnover.t/1e6),Math.round(k.turnover.tHE/1e6),Math.round(k.turnover.tO/1e6),'lv',k.turnover.lv,k.turnover.b,'f1',k.f1.a,k.f1.t,'f2',k.f2.a,'lppc',k.lppc.a.toFixed(2),k.lppc.b,'pcbt',k.pcbt.a,k.pcbt.t,k.pcbt.b,'tot',x.bonus,'ovr',JSON.stringify(x.ovr))});
if(process.argv[3]){st.sales=S;fs.writeFileSync(process.argv[3],JSON.stringify(st))}

var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('/home/claude/kpi/engine.js','utf8')+';global.KPI=KPI');
var st=JSON.parse(fs.readFileSync('/home/claude/kpi/state_live.json','utf8'));
var wb=XLSX.read(fs.readFileSync('/mnt/user-data/uploads/b9e91119-data_32.xlsx'),{type:'buffer'}),r=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:null});
var di=r[0].indexOf('ORDER_DT');r=r.map(function(x,i){if(!i||x[di]==null)return x;var y=x.slice();y[di]=typeof y[di]==='number'?y[di]+31:y[di];return y});
st.sales=KPI.computeSales(r,st.mcp);
function tv(S,v){var E=S.targetE||S.target;return Object.assign({},S,{targetE:E,target:v==='O'?S.targetO:v==='HE'?S.targetHE:E})}
var out={};['base','O','HE','E'].forEach(function(v){var M=KPI.buildModel(v==='base'?st:tv(st,v));out[v]=M.reps.map(function(x){return[x.short,x.k.turnover.b,x.k.turnover.lv,x.bonus,(x.ovr||{}).b,Math.round(x.k.turnover.t/1e6)]})});
var same=['O','HE','E'].map(function(v){return out[v].every(function(x,i){var y=out.base[i];return x[1]===y[1]&&x[2]===y[2]&&x[3]===y[3]&&x[4]===y[4]})});console.log('bonus same as base:',same);console.log(out.O.slice(0,3),out.base.slice(0,3));

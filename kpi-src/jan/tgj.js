var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('/home/claude/kpi/engine.js','utf8')+';global.KPI=KPI');
function rd(f){var wb=XLSX.read(fs.readFileSync(f),{type:'buffer'});var out=null;wb.SheetNames.forEach(function(s){var r=XLSX.utils.sheet_to_json(wb.Sheets[s],{header:1,raw:true,defval:null});if(!out&&KPI.detectType(r))out={t:KPI.detectType(r),r:r}});return out}
var o={};['b47b6e6d-TARGETACTUAL_BY_STD_SKU_-BY_SM_5','c03f2833-TARGETACTUAL_BY_STD_SKU_-BY_SM_6','4ba0ad4e-TARGETACTUAL_BY_STD_SKU_-BY_SM_7'].forEach(function(f,i){var x=rd('/mnt/user-data/uploads/'+f+'.xlsx');var T=KPI.parseTarget(x.r);console.log(x.t,T.month,Object.keys(T.pos).length);o[['E','HE','O'][i]]=T});
fs.writeFileSync('/tmp/tgj.json',JSON.stringify(o));
var ps=Object.keys(o.E.pos).sort();ps.forEach(function(p){console.log(p.slice(-2),o.E.pos[p].name,Math.round(o.E.pos[p].target),Math.round(o.HE.pos[p].target),Math.round(o.O.pos[p].target),(o.HE.pos[p].target/o.E.pos[p].target).toFixed(3),(o.O.pos[p].target/o.E.pos[p].target).toFixed(3))});
var t=function(k){return ps.reduce(function(s,p){return s+o[k].pos[p].target},0)};console.log('tot',t('E'),t('HE'),t('O'));

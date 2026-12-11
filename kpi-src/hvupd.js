var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('/home/claude/kpi/engine.js','utf8')+';global.KPI=KPI');
function rd(f){var wb=XLSX.read(fs.readFileSync(f),{type:'buffer'});return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:null})}
var st=JSON.parse(fs.readFileSync('/home/claude/kpi/state_live.json','utf8'));var out={};
process.argv.slice(2).forEach(function(f){var R=rd(f),t=KPI.detectType(R),r;
 if(t==='cap')r=KPI.parseCap(R);else if(t==='hvb')r=KPI.parseHVB(R);else if(t==='hv')r=KPI.parseHV(R,st);else{console.log(f,'type',t);return}
 out[t]=r;var o=st[t]||{};console.log('==',f.split('/').pop(),t,'rows',R.length,'keys',Object.keys(r).join(','),'| old keys',Object.keys(o).join(','));
 for(var k in r){var v=r[k],w=o[k];var len=function(x){return Array.isArray(x)?x.length:(x&&typeof x==='object')?Object.keys(x).length:x};console.log('   ',k,JSON.stringify(len(w)),'->',JSON.stringify(len(v)))}});
fs.writeFileSync('/tmp/hv_new.json',JSON.stringify(out));

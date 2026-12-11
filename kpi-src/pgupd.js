var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('/home/claude/kpi/engine.js','utf8')+';global.KPI=KPI');
function rd(f){var wb=XLSX.read(fs.readFileSync(f),{type:'buffer'});return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:null})}
var st=JSON.parse(fs.readFileSync('/home/claude/kpi/state_live.json','utf8'));var out={};
process.argv.slice(2).map(function(f){return [f]}).forEach(function(a){var R=rd(a[0]),t=KPI.detectType(R);var r=KPI.parsePG(R,t);out[t]=r;
 var o=st[t];console.log('==',a[0].split('/').pop(),t,'month',r.month,'progs',o.progs.length,'->',r.progs.length,'list',o.list.length,'->',r.list.length,'sample',JSON.stringify(r.list[0]));
 var on={};o.progs.forEach(function(p){on[p.name]=p});var nn={};r.progs.forEach(function(p){nn[p.name]=p});
 r.progs.forEach(function(p,i){var cntN=r.list.filter(function(x){return x[2]===i||x[1]===i}).length;console.log((on[p.name]?'  ':'+ ')+p.scope.padEnd(5),p.name.replace('2026.12_',''),'min',p.min,'pct',p.pct,'mult',p.mult,'flat',p.flat)});
 o.progs.forEach(function(p){if(!nn[p.name])console.log('- ',p.name)});
 r.progs.forEach(function(p){if(on[p.name]){var a=on[p.name],ch=[];['scope','min','pct','mult','flat','cap','max'].forEach(function(k){if(JSON.stringify(a[k])!==JSON.stringify(p[k]))ch.push(k+':'+a[k]+'→'+p[k])});if(ch.length)console.log('  ~',p.name,ch.join(' '))}});
});
fs.writeFileSync('/tmp/pg_new.json',JSON.stringify(out));

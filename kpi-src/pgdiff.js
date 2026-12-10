var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('engine.js','utf8')+';global.KPI=KPI');
var st=JSON.parse(fs.readFileSync('state_live.json','utf8')),out={};
[['/home/claude/in/data_4.xlsx','sptt'],['/home/claude/in/data_5.xlsx','gkt']].forEach(function(a){var wb=XLSX.read(fs.readFileSync(a[0]),{type:'buffer'}),R=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:null});
 var N=KPI.parsePG(R,a[1]),O=st[a[1]];out[a[1]]=N;console.log('=== ',a[1],'old',O.list.length,O.progs.length,'new',N.list.length,N.progs.length,N.month);
 var pn=function(P,i){return P.progs[i].name.replace(/^2026\.12_/,'')};
 var on=O.progs.map(function(p){return p.name}),nn=N.progs.map(function(p){return p.name});
 nn.forEach(function(n){if(on.indexOf(n)<0)console.log(' + CT mới',n)});on.forEach(function(n){if(nn.indexOf(n)<0)console.log(' - CT bỏ',n)});
 N.progs.forEach(function(p,i){var j=on.indexOf(p.name);if(j<0)return;var q=O.progs[j];['scope','min','pct','mult','flat','cap','bp'].forEach(function(k){if(JSON.stringify(p[k])!==JSON.stringify(q[k]))console.log(' ~',pn(N,i),k,q[k],'->',p[k])});if(JSON.stringify(p.tiers)!==JSON.stringify(q.tiers))console.log(' ~ tiers',pn(N,i));if(p.scheme!==q.scheme)console.log(' ~ scheme text',pn(N,i))});
 var key=function(P,x){return x[0]+'|'+P.progs[x[2]].name};var om={},nm={};O.list.forEach(function(x){om[key(O,x)]=x});N.list.forEach(function(x){nm[key(N,x)]=x});
 var add={},rem={},mv={},up={},dn={},dup=N.list.length-Object.keys(nm).length;
 for(var k in nm){var p=k.split('|')[1];if(!om[k])(add[p]=add[p]||[]).push(nm[k]);else{if(om[k][1]!==nm[k][1])(mv[p]=mv[p]||[]).push([k,om[k][1].slice(-2),nm[k][1].slice(-2)]);if((nm[k][3]||0)>(om[k][3]||0)+1)(up[p]=up[p]||[]).push([k,om[k][3],nm[k][3]]);if((nm[k][3]||0)<(om[k][3]||0)-1)(dn[p]=dn[p]||[]).push([k,om[k][3],nm[k][3]])}}
 for(var k2 in om){var p2=k2.split('|')[1];if(!nm[k2])(rem[p2]=rem[p2]||[]).push(om[k2])}
 console.log(' dups',dup);var all={};[add,rem,mv,up,dn].forEach(function(o){for(var p in o)all[p]=1});
 Object.keys(all).forEach(function(p){console.log(' >',p.replace(/^2026\.12_/,''),'| thêm',(add[p]||[]).length,'bớt',(rem[p]||[]).length,'đổi ĐDKD',(mv[p]||[]).length,'CT tăng',(up[p]||[]).length,'CT giảm',(dn[p]||[]).length);
  (add[p]||[]).slice(0,6).forEach(function(x){console.log('    +',x[0],x[1].slice(-2),x[3])});(rem[p]||[]).slice(0,6).forEach(function(x){console.log('    -',x[0],x[1].slice(-2),x[3])});(up[p]||[]).concat(dn[p]||[]).slice(0,6).forEach(function(x){console.log('    ~',x[0].split('|')[0],x[1],'->',x[2])});(mv[p]||[]).slice(0,4).forEach(function(x){console.log('    ⇄',x[0].split('|')[0],x[1],'->',x[2])})});
 console.log(' sample new',JSON.stringify(N.list[0]));
});
fs.writeFileSync('/tmp/pg0412.json',JSON.stringify(out));

var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('engine.js','utf8')+';global.KPI=KPI');
var st=JSON.parse(fs.readFileSync('state_live.json','utf8'));
function rd(f){var wb=XLSX.read(fs.readFileSync(f),{type:'buffer'});var out=null;wb.SheetNames.forEach(function(s){var r=XLSX.utils.sheet_to_json(wb.Sheets[s],{header:1,raw:true,defval:null});if(!out&&KPI.detectType(r))out={t:KPI.detectType(r),r:r}});return out}
var raw=rd(process.argv[2]),tgf=rd(process.argv[3]);
var h11=KPI.parseHistory(raw.r,st.mcp);console.log('hist month',h11.month,Object.keys(h11).slice(0,10));
var now=new Date().toISOString();
var ar={};for(var k in st)if(k!=='arch'&&k!=='hist')ar[k]=st[k];
var root={};
root.mcp=KPI.fullMcp(st.mcp);delete root.mcp.full;root.mcp.cut='2026-11-25';root.mcp.nw=[];
root.target=KPI.parseTarget(tgf.r);root.target0=JSON.parse(JSON.stringify(root.target));root.target0.file='TARGETACTUAL BY STD SKU -BY SM (01/12).xlsx';root.target0.at=now;
root.sales=KPI.computeSales(raw.r.slice(0,1),root.mcp);root.salesF=null;
root.hist={};for(var hk in st.hist)if(hk>='2026-09')root.hist[hk]=st.hist[hk];root.hist[h11.month]=h11;
root.vsch=st.vsch;root.hvb=st.hvb;
root.files={mcp:{name:st.files.mcp.name+' · khóa MCP 25/11 cho T12',at:st.files.mcp.at},target:{name:'TARGETACTUAL BY STD SKU -BY SM (01/12).xlsx',at:now},vsch:st.files.vsch,hvb:st.files.hvb};
['hist 2026-09','hist 2026-10'].forEach(function(k){if(st.files[k])root.files[k]=st.files[k]});root.files['hist 2026-11']={name:'RAW_DATA_1.xlsx – chốt tháng 11',at:now};
root.arch={'2026-11':ar};
fs.writeFileSync('state_live.json',JSON.stringify(root));
console.log('root keys',Object.keys(root),'mcp',root.mcp.outlets.length,'target',Object.keys(root.target.pos).length,root.target.month,'sales',root.sales.from,root.sales.to,Object.keys(root.sales.pos||{}).length);

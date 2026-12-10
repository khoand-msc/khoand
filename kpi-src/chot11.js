var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('engine.js','utf8')+';global.KPI=KPI');
var st=JSON.parse(fs.readFileSync('state_live.json','utf8'));var f=process.argv[2],nm=process.argv[3];
var wb=XLSX.read(fs.readFileSync(f),{type:'buffer'}),rows=null;wb.SheetNames.forEach(function(s){var r=XLSX.utils.sheet_to_json(wb.Sheets[s],{header:1,raw:true,defval:null});if(!rows&&KPI.detectType(r)==='sales')rows=r});
var A=st.arch['2026-11'],now=new Date().toISOString();
var S=KPI.computeSales(rows,A.mcp);console.log('month',S.from,S.to);
var same=JSON.stringify(S.pos)===JSON.stringify(A.sales.pos);console.log('arch sales identical:',same);
A.sales=S;A.salesF=A.mcp&&A.mcp.nw&&A.mcp.nw.length?KPI.computeSales(rows,KPI.fullMcp(A.mcp)):A.salesF;
A.files=A.files||{};A.files.sales={name:nm+' (đến 30/11 · ĐÃ CHỐT T11)',at:now};A.closed={at:now,file:nm};
var H=KPI.parseHistory(rows,A.mcp);console.log('hist identical:',JSON.stringify(H)===JSON.stringify(st.hist['2026-11']),H.month);
st.hist['2026-11']=H;st.files['hist 2026-11']={name:nm+' – chốt tháng 11 (dữ liệu tĩnh)',at:now};
var tc=KPI.parseTocs(rows);if(tc&&tc.month){console.log('tocs',tc.month,tc.list.length,'prev',(st.tocs.m[tc.month]||{list:[]}).list.length);st.tocs.m[tc.month]={to:tc.to,list:tc.list};Object.assign(st.tocs.sku,tc.sku);Object.assign(st.tocs.nm,tc.nm)}
var t=0;for(var p in S.pos)t+=S.pos[p].sales;console.log('total',t);
fs.writeFileSync('state_live.json',JSON.stringify(st));

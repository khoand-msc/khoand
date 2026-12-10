var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('engine.js','utf8')+';global.KPI=KPI');
var st=JSON.parse(fs.readFileSync('state_live.json','utf8'));
function rowsOf(f,type){var wb=XLSX.read(fs.readFileSync(f),{type:'buffer'}),R=null;wb.SheetNames.forEach(function(s){var r=XLSX.utils.sheet_to_json(wb.Sheets[s],{header:1,raw:true,defval:null});if(!R&&KPI.detectType(r)===type)R=r});if(!R)throw new Error('no '+type);return R}
var mr=rowsOf(process.argv[2],'mcp');st.mcp=KPI.parseMCP(mr);
var sr=rowsOf(process.argv[3],'sales');st.sales=KPI.computeSales(sr,st.mcp);st.salesF=st.mcp.nw&&st.mcp.nw.length?KPI.computeSales(sr,KPI.fullMcp(st.mcp)):null;
st.files.mcp={name:process.argv[4],at:new Date().toISOString()};
console.log('cut',st.mcp.cut,'locked',st.mcp.outlets.length,'nw',st.mcp.nw.length);
fs.writeFileSync('state_live.json',JSON.stringify(st));

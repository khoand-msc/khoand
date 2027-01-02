/* Chuyển tháng: T12/2026 (data_32 chốt) → nút xem lại; T01/2027 theo CV 03 với 3 mức CT E/HE/O */
var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('/home/claude/kpi/engine.js','utf8')+';global.KPI=KPI');
var st=JSON.parse(fs.readFileSync('/home/claude/kpi/state_live.json','utf8'));
function rd(f){var wb=XLSX.read(fs.readFileSync(f),{type:'buffer'});var out=null;wb.SheetNames.forEach(function(s){var r=XLSX.utils.sheet_to_json(wb.Sheets[s],{header:1,raw:true,defval:null});if(!out&&KPI.detectType(r))out={t:KPI.detectType(r),r:r}});return out}
var D32=process.argv[2],FE=process.argv[3],FHE=process.argv[4],FO=process.argv[5],now=new Date().toISOString();
var raw=rd(D32);if(raw.t!=='sales')throw 'not sales';
/* 1. lịch sử T12 từ data_32 (đối chiếu với state hiện tại) */
var S=KPI.computeSales(raw.r,st.mcp),same=JSON.stringify(S.pos)===JSON.stringify(st.sales.pos);console.log('data_32 = state T12:',same,S.from,S.to);if(!same)throw 'state khác data_32';
var h12=KPI.parseHistory(raw.r,st.mcp);console.log('hist',h12.month,Object.keys(h12.pos).length);
/* 2. lưu T12 */
var a12={};for(var k in st)if(k!=='arch'&&k!=='hist')a12[k]=st[k];a12.closed={at:now,file:'data_32.xlsx'};a12.files=Object.assign({},st.files);a12.files.sales={name:'data_32.xlsx (01–31/12 · ĐÃ CHỐT T12)',at:now};
/* 3. T11: giữ bản rút gọn, ẩn khỏi nút tháng (dùng cho TĐV / T12 so T11 / TBTL Tết khi xem lại T12) */
var A11=st.arch['2026-11'],a11={};['mcp','target','target0','target1','sales','files','hv','hvb','combo','ctkh','sptt','gkt','tbdk','vsch','hist','closed','kkm'].forEach(function(k){if(A11[k]!==undefined)a11[k]=A11[k]});a11.hidden=true;
/* 4. tháng 1 */
var tE=KPI.parseTarget(rd(FE).r),tHE=KPI.parseTarget(rd(FHE).r),tO=KPI.parseTarget(rd(FO).r);[tE,tHE,tO].forEach(function(t){if(t.month!=='01/2027')throw 'target month '+t.month});
tE.label='E';tHE.label='HE';tO.label='O';
var root={};root.mcp=KPI.fullMcp(st.mcp);delete root.mcp.full;root.mcp.cut='2026-12-25';root.mcp.nw=[];root.mcp.excl=[];
root.target=tE;root.target0=JSON.parse(JSON.stringify(tE));root.target0.label='E gốc';root.targetHE=tHE;root.targetO=tO;
root.sales=KPI.computeSales(raw.r.slice(0,1),root.mcp);root.salesF=null;
root.hist={};for(var hk in st.hist)root.hist[hk]=st.hist[hk];root.hist['2026-12']=h12;
root.vsch=st.vsch;root.hvb=st.hvb;
root.files={mcp:{name:st.files.mcp.name.replace(/ · khóa.*$/,'')+' · MCP cuối T12 (mẫu số T1 chốt 25/12)',at:st.files.mcp.at},
  target:{name:'TARGETACTUAL BY STD SKU -BY SM_5 · CT E T01/2027',at:now},targetHE:{name:'TARGETACTUAL BY STD SKU -BY SM_6 · CT HE T01/2027',at:now},targetO:{name:'TARGETACTUAL BY STD SKU -BY SM_7 · CT O T01/2027',at:now},
  vsch:st.files.vsch,hvb:st.files.hvb,'hist 2026-09':st.files['hist 2026-09'],'hist 2026-10':st.files['hist 2026-10'],'hist 2026-11':st.files['hist 2026-11'],'hist 2026-12':{name:'data_32.xlsx – chốt tháng 12 (dữ liệu tĩnh)',at:now}};
root.arch={'2026-12':a12,'2026-11':a11};
fs.writeFileSync('/home/claude/kpi/state_live.json',JSON.stringify(root));
var tot=function(t){var s=0;for(var p in t.pos)s+=t.pos[p].target;return s};
console.log('root',Object.keys(root).join(','),'mcp',root.mcp.outlets.length,'E',tot(tE),'HE',tot(tHE),'O',tot(tO),'size',JSON.stringify(root).length);

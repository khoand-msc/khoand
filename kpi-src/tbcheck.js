var fs=require('fs'),XLSX=require('xlsx');eval(fs.readFileSync('engine.js','utf8')+';global.KPI=KPI');
var st=JSON.parse(fs.readFileSync('state_live.json','utf8'));var A='/mnt/user-data/attachments/da3bdc4d-66f8-5dcc-8ef2-2257538b89eb/';
function rd(f){var wb=XLSX.read(fs.readFileSync(A+f),{type:'buffer'});return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:null})}
var out={};
['c5d62e60-DanhSachXetBoHinhTrungBay_67.xlsx','efcbd4a1-DanhSachXetBoHinhTrungBay_15.xlsx'].forEach(function(f){var r=KPI.parseTbbh(rd(f));var c={};r.list.forEach(function(x){c[x[1]]=(c[x[1]]||0)+1});console.log(f,r.list.length,r.to,JSON.stringify(c));out[f]=r});
['5d597839-DANH_SACH_KET_QUA_CUA_HANG_THAM_GIA_CHUONG_TRINH_-_2026-11-25T081952.455.xlsx','13e861c6-DANH_SACH_KET_QUA_CUA_HANG_THAM_GIA_CHUONG_TRINH_12.xlsx'].forEach(function(f){var R=rd(f);var r=KPI.parseTbdk(R);var c={};r.list.forEach(function(x){c[x[1]]=(c[x[1]]||0)+1});console.log(f,r.list.length,JSON.stringify(c));out[f]=r});
var oc={};st.tbbh.list.forEach(function(x){oc[x[1]]=(oc[x[1]]||0)+1});console.log('old tbbh',st.tbbh.list.length,st.tbbh.to,JSON.stringify(oc));
var od={};st.tbdk.list.forEach(function(x){od[x[1]]=(od[x[1]]||0)+1});console.log('old tbdk',st.tbdk.list.length,JSON.stringify(od),Object.keys(st.tbdk));
fs.writeFileSync('/tmp/tbnew.json',JSON.stringify(out));

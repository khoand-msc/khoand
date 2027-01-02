/* KPI engine — Công văn 21-011026 + điều chỉnh 25-221026 (PC_BT ≥1 line MOQ). Dùng chung cho build (node) và trang web. */
var KPI = (function () {
  var FOCUS1_OBJ = 'Trà Búp Non Tea 365';
  var FOCUS2_CODES = ['04HP00639'];
  var EXCL_LPPC = { 'Processed Meats': 1, 'Beer': 1 };
  /* Công văn 26 (từ T11/2026): LPPC đơn ≥1 mã; Trận Xanh = 1 đơn MOQ có đồng thời 2 nhóm SP Tết: Nước giặt xả Chanté + Trà Bupnon TEA365 (20 ASO); Trận Vàng = Hạt nêm Chinsu ngọt thanh xương hầm cô đặc (15 ASO) */
  var TET = { 'Nam Ngư': ['03NM00980', '03NM00981', '03NM00984', '03NM00798', '03NM00797', '03NM00982', '03NM00983'], 'Chinsu': ['03OT00548', '03OT00547', '03OT00559', '03OT00558', '03OT00382', '03OT00381', '03OT00215', '03OT00214', '03OT00217', '03OT00216', '03NM00986', '03NM00987', '03NM00988'], 'Kokomi': ['02KK00313', '02KK00361', '02KK00360'], 'Omachi': ['02OM00338', '02OM00772', '02OM00770', '02OM00771', '02OM00951'], 'Chanté': ['04HP00636', '04HP00637', '04HP00638'], 'Vinacafé': ['08CF00980', '08CF00979'], 'TEA365': ['08TR00055', '08TR00056', '08TR00057'], 'Wake up 247': ['08TL00111'] };
  var TETC = {}; for (var tb in TET) TET[tb].forEach(function (c) { TETC[c] = tb; });
  var ONS_C = { m: null, s: null }; function onSetOf(mcp) { if (ONS_C.m === mcp) return ONS_C.s; var s = {}; (mcp.outlets || []).concat(mcp.nw || []).forEach(function (o) { if (o[4] === 'ON') s[o[0]] = 1; }); ONS_C = { m: mcp, s: s }; return s; } function rulesFor(ym) { if (ym >= '2027-01') return { cv: 103, cvName: 'CV 03-010127', lppcMin: 1, focus1: 0, focus1Min: 20, focus2: 35, f1: 'nn', noTea: true, f1n: 'Trận Xanh · Nước mắm Nam Ngư 500ml/750ml/900ml (MOQ) · CT theo miền, tối thiểu 20 ASO', f2n: 'Trận Vàng · Nước khoáng Vivant chứa khoáng 490ml (MOQ) · 35 ASO' }; if (ym >= '2026-12') return { cv: 37, lppcMin: 1, focus1: 0, focus1Rate: 0.24, f1Off: true, focus2: 35, f1: 'coffee', noTea: true, f1n: 'Trận Xanh · Cà phê các loại (MOQ) · 24% MCP L1 OFF', f2n: 'Trận Vàng · Tea 365 lài vị chanh 450ml/500ml (MOQ) · 35 ASO' }; return ym >= '2026-11' ? { cv: 26, lppcMin: 1, focus1: 20, focus2: 15, f1: 'tet2', f1n: 'Trận Xanh · KH 3 nhóm ưu tiên mua đủ Chanté NGX Tết + Tea 365 Tết (MOQ, có thể khác đơn)', f2n: 'Trận Vàng · Hạt nêm ngọt thanh xương hầm, mỗi loại ≥6 lẻ/đơn' } : { cv: 21, lppcMin: 4, focus1: 72, focus2: 26, f1: 'obj', f1n: 'Trận Xanh · Trà Búp Non Tea 365', f2n: 'Trận Vàng · Homey Jeju túi 2.9kg' }; }
  var HVG = ['Chanté', 'Chinsu', 'Kokomi', 'Nam Ngư'];
  function hvgFor(y, m) { var ym = m == null ? String(y).slice(0, 7) : y + '-' + ('0' + m).slice(-2); return ym >= '2026-12' ? ['Bupnon TEA365', 'Omachi', 'Vinacafe', 'Wake up 247'] : HVG; }
  /* CV 37 (T12/2026): Turnover, PC, LPPC, ASO_ALL trừ NGÀNH HÀNG Tea (Sub Div 'Tea' – ngành mới; Trà Búp Non Tea 365 thuộc Refreshment Drinks, vẫn tính) */
  function isTea(obj, sub) { return /^Tea$/i.test(sub || ''); }
  /* CV 517 (T12/2026): thưởng đầu thùng HMP (trừ NET) + thưởng ASO ngành thịt chế biến */
  var B12 = { hpcBrands: /^(Joins|Homey|Chanté)$/i, hpcR: [8000, 9000, 10000], hpcCap: 2340000, meatExcl: /da heo.*mắm tỏi/i, meatMin: 100000, meatR: [[40, 10000], [60, 20000], [80, 30000]], meatCap: 2340000, nppMin: 0.9, gvObj: /^(Dầu Hào Chinsu|Xốt Chinsu|Xốt nhà hàng Chinsu|Nước mắm Nam Ngư Nhãn Vàng|Nước chấm Nam Ngư pha sẵn|Nước mắm Nam Ngư Chai thủy tinh)$/i, gvR: 7000, gvCap: 1500000 };
  function packQty(desc) { var m = String(desc || '').match(/(\d+)\s*(bl|lốc|chai|lon|gói|hộp|túi)/gi), q = 1; (m || []).forEach(function (t) { q *= parseInt(t, 10) || 1; }); return q; }
  var POLICY = {
    region: 'Nam Trung Bộ & Tây Nguyên',
    lppc1: 4.5, lppc2: 4.7, meat: 3.8, focus1: 72, focus2: 26,
    pcBtRate: 0.65, pcOnRate: 0.5, asoRate: 0.8,
    bonus: { turnover: 5600000, turnover95: 3920000, pcbt: 2200000, lppc2: 2000000, lppc1: 1800000, aso: 1040000,
      f1: 1000000, f1_90: 800000, f2: 800000, f2_90: 640000, pcon: 1500000, meat: 400000 },
    holidays: []
  };

  /* CV 03-010127 (từ T01/2027): 3 mức chỉ tiêu doanh số E/HE/O; LPPC 1 mức 4.7; Trận Xanh 1,2tr/960k; Trận Vàng 1tr/800k */
  var POLICY03 = {
    region: 'Nam Trung Bộ & Tây Nguyên', cv: 103,
    lppc1: 4.7, lppc2: 4.7, meat: 3.8, focus1: 0, focus2: 35,
    pcBtRate: 0.65, pcOnRate: 0.5, asoRate: 0.8,
    bonus: { turnover: 7100000, turnoverHE: 9100000, turnoverO: 9700000, turnover95: 0, pcbt: 1000000, lppc2: 1500000, lppc1: 1500000, aso: 1000000,
      f1: 1200000, f1_90: 960000, f2: 1000000, f2_90: 800000, pcon: 1000000, meat: 400000 },
    base: { prov: { ge6: 5660000, lt6: 5460000 }, city: { ge6: 6460000, lt6: 6260000 } }, ovr: { rate: 0.02, cap: 2000000, min: 1.03, npp: 1 },
    holidays: ['2027-01-01']
  };
  function policyFor(ym) { return ym >= '2027-01' ? POLICY03 : POLICY; }
  /* Chương trình thưởng ĐDKD tháng 10.2026 — CV 453 (Kokomi), 448 (Gia vị), 451 (Meat) */
  var BONUS = {
    kkm: { objs: ['Mì Kokomi Đại 90', 'Mì trộn Kokomi Đại 90'], from: '2026-10-15', to: '2026-10-31', l1: 300000, l2: 500000, l2pct: 1.08 },
    nmcc: { objs: ['Nước mắm Chinsu Cá Hồi', 'Nước mắm Chinsu Cá Cơm Biển Đông', 'Nước mắm Chinsu Cá Cơm Biển Đông 365', 'Nước mắm Chinsu Cá Cơm Biển Đông VIP', 'Nước chấm Nam Ngư pha sẵn', 'Nước mắm Nam Ngư Nhãn Vàng', 'Nước mắm Nam Ngư Chai thủy tinh'], minOrder: 150000, minAso: 15, per: 10000 },
    xot: { objs: ['Xốt Chinsu', 'Xốt nhà hàng Chinsu'], minBox: 2, minAso: 5, per: 10000 },
    meatExcl: /Festive|Bin\s*&\s*Bon heo 82|Chà bông Ponnie premium/i,
    m1: { objs: ['Xúc Xích Cao Bồi', 'Xúc xích Heo cao bồi xì xèo', 'Hotdog Ponnie'], r1: 5000, r2: 10000, cap: 1500000 },
    m2: { objs: ['Xúc Xích Cao Bồi Đũa Phép', 'Chân gà Ponnie', 'Snack Ponnie', 'Xúc xích Ponnie Cao Cấp', 'Xúc Xích Cao Bồi Lắc'], r1: 15000, r2: 30000, cap: 1500000 },
    m3: { objs: ['Xúc Xích Cao Bồi Xốt Lắc', 'Xúc Xích Cao Bồi Cuốn Cuốn'], r1: 0, r2: 1000, cap: 1000000 },
    step: 200000
  };
  function packOf(desc) { var m = /(\d+)\s*(hộp|hũ|chai|gói|túi|ly|lon)\s*x\s*[(\d]/i.exec(desc || '') || /(\d+)\s*(hộp|hũ|chai|gói|túi|ly|lon)/i.exec(desc || ''); return m ? +m[1] : 1; }
  function norm(s) { return s == null ? '' : String(s).trim(); }
  function cleanSS(s) { s = norm(s); var i = s.indexOf('-'); return i > 0 && /\d/.test(s.slice(0, i)) ? s.slice(i + 1).trim() : s; }
  function toDate(v) {
    if (v instanceof Date) return isNaN(v) ? null : v;
    if (typeof v === 'number') { var dd = Math.floor(v), sec = Math.round((v - dd) * 86400); return new Date(1899, 11, 30 + dd, 0, 0, sec); }
    if (typeof v === 'string' && v) { var m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (m) return new Date(+m[3], +m[2] - 1, +m[1]); var d = new Date(v); return isNaN(d) ? null : d; }
    return null;
  }
  function ymd(d) { var y = d.getFullYear(), m = d.getMonth() + 1, dd = d.getDate(); return y + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd; }
  function outletKey(v) { if (v == null || v === '') return ''; var s = String(v).trim(); if (/^\d+\.0+$/.test(s)) s = s.replace(/\.0+$/, ''); return s; }
  function num(v) { var n = typeof v === 'number' ? v : parseFloat(String(v || '').replace(/,/g, '')); return isFinite(n) ? n : 0; }

  /* RAW_DATA (báo cáo xuất nhanh) → tên cột chuẩn của file data doanh số */
  var RAW_ALIAS = { 'ORDER NUM': 'ORDER_NUM', 'ORDER STATUS': 'STATUS_CD', 'ORDER DATE': 'ORDER_DT', 'OUTLET CODE': 'OUTLET_CODE', 'SUB DIV': 'SUB_DIVISION', 'BRAND': 'BRAND_DESC', 'SKU CODE': 'ITEM_CODE', 'SKU DESC': 'ITEM_DESC', 'FREE ITEM FLAG': 'FREE_ITEM_FLAG', 'TOTAL CASES': 'Total Cases (Sales & Promo)', 'TOTAL PIECES': 'Total Pieces (Sales & Promo)', 'L1': 'x_msc_business_type_l1', 'L2': 'x_msc_business_type_l2', 'L3': 'x_msc_business_type_l3', 'SALETEAM': 'SALE TEAM', 'Ward': 'ward' };
  function headerIndex(rows, must) {
    for (var r = 0; r < Math.min(rows.length, 15); r++) {
      var row = (rows[r] || []).map(norm); if (row.indexOf('ORDER NUM') >= 0 && row.indexOf('ORDER_NUM') < 0) row = row.map(function (c) { return RAW_ALIAS[c] && row.indexOf(RAW_ALIAS[c]) < 0 ? RAW_ALIAS[c] : c; });
      var ok = must.every(function (c) { return row.indexOf(c) >= 0; });
      if (ok) { var idx = {}; row.forEach(function (c, i) { if (c && !(c in idx)) idx[c] = i; }); return { r: r, idx: idx }; }
    }
    return null;
  }


  /* TOCS: Tương ớt Chin-Su mã Tết – gom theo KH × ĐDKD × SKU cho 1 tháng */
  function parseTocs(rows) {
    var h = headerIndex(rows, ['POS_CODE', 'ORDER_NUM', 'MOQ_FLAG']); if (!h) return null; var I = h.idx;
    var cs = I['Total Cases (Sales & Promo)'] != null ? I['Total Cases (Sales & Promo)'] : I['Total Cases (Sales & Promo) '], sc = 'Sales Before Discount' in I ? 'Sales Before Discount' : 'Sales After Discount';
    var o = {}, sku = {}, nm = {}, mx = null;
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue;
      var p = norm(x[I['POS_CODE']]), d = toDate(x[I['ORDER_DT']]); if (!p || !d || !isMixPos(p)) continue; if (/cancel/i.test(norm(x[I['STATUS_CD']]))) continue;
      if (!mx || d > mx) mx = d;
      var ds = norm(x[I['ITEM_DESC']]); if (!/tương ớt chin-?su/i.test(ds) || !/tết/i.test(ds)) continue;
      var c = norm(x[I['ITEM_CODE']]), oc = outletKey(x[I['OUTLET_CODE']]), k = oc + '|' + p + '|' + c, fr = norm(x[I['FREE_ITEM_FLAG']]) === 'Y', q = num(x[cs]), s = num(x[I[sc]]), day = d.getDate();
      sku[c] = ds; if (I['OUTLET NAME'] != null) nm[oc] = norm(x[I['OUTLET NAME']]);
      var a = o[k] || (o[k] = [oc, p, c, 0, 0, 0, 0, 0, {}]);
      if (fr) a[5] += q; else { a[3] += q; a[4] += s; a[7] = Math.max(a[7], day); a[8][norm(x[I['ORDER_NUM']])] = 1; if (!a[6] || day < a[6]) a[6] = day; }
    }
    var L = []; for (var kk in o) { var z = o[kk]; z[3] = Math.round(z[3] * 1000) / 1000; z[4] = Math.round(z[4]); z[5] = Math.round(z[5] * 1000) / 1000; z[8] = Object.keys(z[8]).length; L.push(z); }
    return { month: mx ? ymd(mx).slice(0, 7) : null, to: mx ? ymd(mx) : null, list: L, sku: sku, nm: nm };
  }
  function detectType(rows) {
    if (headerIndex(rows, ['Mã SO', 'Ngày tạo đơn', 'Mã cửa hàng', 'Tổng SL (ĐVT Lẻ)'])) return 'rt';
    if (headerIndex(rows, ['POS_CODE', 'ORDER_NUM', 'MOQ_FLAG'])) return 'sales';
    if (headerIndex(rows, ['Outlet_code', 'Position code', 'Frequency'])) return 'mcp';
    if (headerIndex(rows, ['POS_CODE', 'TARGET SO'])) return 'target';
    if (headerIndex(rows, ['SM CODE', 'Chỉ tiêu thưởng', 'Mức 2'])) return 'kkm';
    if (headerIndex(rows, ['Outlet code', 'Sub division', 'Target current month'])) return 'ctkh';
    if (headerIndex(rows, ['Mã KH', 'Nhãn hàng', 'Phân loại nhãn hàng'])) return 'hvb';
    if (headerIndex(rows, ['Mã KH', 'Phân loại KH', 'Chỉ tiêu nền'])) return 'hv';
    if (headerIndex(rows, ['OUTLET_CD', 'PROMO_ID', 'PROMO_GROUP'])) return 'combo';
    if (headerIndex(rows, ['Mã KH', 'Mã STD', 'Cap (115% chỉ tiêu)'])) return 'cap';
    if (headerIndex(rows, ['Mã CH', 'Tên chương trình', 'Mức đăng ký'])) return 'tbdk';
    if (headerIndex(rows, ['Mã CH', 'Tên CT', 'Mức ĐK'])) return 'tbdk';
    if (headerIndex(rows, ['Mã cửa hàng', 'Tên bộ hình', 'Tên CT', 'Kết quả'])) return 'tbbh';
    if (headerIndex(rows, ['OUTLET_CODE', 'Nhóm chương trình', 'Số bộ hình chụp'])) return 'tbpbi';
    if (headerIndex(rows, ['Mã Cửa hàng', 'Ngày lịch VT', 'Số phút viếng thăm'])) return 'vsch';
    if (headerIndex(rows, ['Ngày VT thực tế', 'Loại VT', 'Trạng thái VT', 'Khoảng cách'])) return 'vhis';
    if (headerIndex(rows, ['OUTLET_CODE', 'Tên Chương Trình', 'Detail Scheme'])) return 'sptt';
    if (headerIndex(rows, ['Outlet Code', 'Tên Chương trình', 'Chỉ tiêu doanh số'])) return 'gkt';
    if (kkmAlt(rows)) return 'kkm';
    return null;
  }

  var ON7 = [['Canteen', 'canteen'], ['Giải trí', 'giai tri'], ['Máy bán hàng tự động', 'may ban hang'], ['Quán nước', 'quan nuoc'], ['Quốc lộ', 'quoc lo'], ['Thể thao', 'the thao'], ['Vận chuyển hành khách', 'van chuyen']];
  function on7Of(l2) { var n = String(l2 || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); for (var i = 0; i < ON7.length; i++) if (n.indexOf(ON7[i][1]) >= 0) return ON7[i][0]; return ''; }
  function isMixPos(p) { return /^SM-FM-/i.test(p); }

  /* MCP: danh sách khách hàng theo tuyến */
  function parseMCP(rows) {
    var h = headerIndex(rows, ['Outlet_code', 'Position code', 'Frequency']); if (!h) throw new Error('Không nhận ra file MCP');
    var I = h.idx, out = [], pos = {};
    var days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], dlab = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    for (var r = h.r + 1; r < rows.length; r++) {
      var x = rows[r]; if (!x) continue;
      var p = norm(x[I['Position code']]), code = outletKey(x[I['Outlet_code']]);
      if (!p || !code || !isMixPos(p)) continue;
      var team = norm(x[I['Saleteam']]); if (team && !/^MIX_LE/i.test(team)) continue;
      var l1 = norm(x[I['L1']]), ch = /On Premise/i.test(l1) ? 'ON' : /Off Premise/i.test(l1) ? 'OFF' : '';
      if (!ch) continue;
      var f = parseInt(norm(x[I['Frequency']]).replace(/\D/g, ''), 10) || 0;
      var vd = []; days.forEach(function (d, i) { if (norm(x[I[d]]) === 'Y') vd.push(dlab[i]); });
      var wk = norm(x[I['ODD_WEEK']]); wk = wk === 'Odd Week' ? 'Lẻ' : wk === 'Even Week' ? 'Chẵn' : '';
      var cdt = 'Created_date' in I ? toDate(x[I['Created_date']]) : null, cd = cdt ? ymd(cdt) : '';
      out.push([code, p, norm(x[I['Outlet_name']]), norm(x[I['Ward']]), ch, f, vd.join(',') + (wk ? ' (' + wk + ')' : ''), Math.round(num(x[I['3M sales']]) / 1000), norm(x[I['Type Outlet']]), norm(x[I['L2']]), cd]);
      if (!pos[p]) pos[p] = { name: norm(x[I['SM name']]), ss: cleanSS(x[I['Sup']]), team: team, sm: norm(x[I['SM code']]) };
    }
    var mx = ''; out.forEach(function (o) { if (o[10] > mx) mx = o[10]; }), cut = '', excl = [], nw = [];
    if (mx) { var yy = +mx.slice(0, 4), mm = +mx.slice(5, 7); if (+mx.slice(8, 10) < 25) { mm--; if (!mm) { mm = 12; yy--; } } cut = yy + '-' + ('0' + mm).slice(-2) + '-25';
      out = out.filter(function (o) { if (o[10] && o[10] > cut) { excl.push([o[0], o[1], o[2], o[10], o[4]]); nw.push(o); return false; } return true; }); }
    return { outlets: out, pos: pos, cut: cut, excl: excl, nw: nw || [] };
  }

  /* Target doanh số theo POS */
  function parseTarget(rows) {
    var h = headerIndex(rows, ['POS_CODE', 'TARGET SO']); if (!h) throw new Error('Không nhận ra file Target');
    var I = h.idx, pos = {}, month = '';
    for (var r = h.r + 1; r < rows.length; r++) {
      var x = rows[r]; if (!x) continue;
      var p = norm(x[I['POS_CODE']]); if (!p || !isMixPos(p)) continue;
      if (!month) month = norm(x[I['MONTH']]);
      var o = pos[p] || (pos[p] = { target: 0, cat: {}, name: norm(x[I['SM NAME']]), ss: cleanSS(x[I['SS']]) });
      var tv = num(x[I['TARGET SO']]), cs = norm(x[I['SUB DIV']]) || 'Khác';
      o.target += tv; o.cat[cs] = (o.cat[cs] || 0) + tv;
      if (cs === 'Processed Meats' && !BONUS.meatExcl.test(norm(x[I['STANDARD_SKU_DESC_2']]))) o.meatT = (o.meatT || 0) + tv;
      var hk = cs + '\u0001' + (norm(x[I['BRAND']]) || 'Khác') + '\u0001' + (norm(x[I['KPI_OBJ_CATLOG']]) || 'Khác'); o.h = o.h || {}; o.h[hk] = (o.h[hk] || 0) + tv;
    }
    for (var k in pos) { pos[k].target = Math.round(pos[k].target); for (var c in pos[k].cat) pos[k].cat[c] = Math.round(pos[k].cat[c]); for (var c3 in (pos[k].h || {})) pos[k].h[c3] = Math.round(pos[k].h[c3]); }
    return { pos: pos, month: month };
  }

  /* Tháng của file data doanh số (YYYY-MM theo ngày đơn lớn nhất) */
  function salesMonth(rows) {
    var h = headerIndex(rows, ['POS_CODE', 'ORDER_NUM', 'MOQ_FLAG']); if (!h) return '';
    var mx = null; for (var r = h.r + 1; r < rows.length; r++) { var d = toDate((rows[r] || [])[h.idx['ORDER_DT']]); if (d && (!mx || d > mx)) mx = d; }
    return mx ? ymd(mx).slice(0, 7) : '';
  }
  /* Lịch sử tháng trước: doanh số theo ngày & ngày mua đầu tiên của từng khách MCP, theo POS × Sub_div|Brand|DMS OBJ */
  function parseHistory(rows, mcp) {
    var h = headerIndex(rows, ['POS_CODE', 'ORDER_NUM', 'MOQ_FLAG']); if (!h) throw new Error('Không nhận ra file data doanh số');
    var I = h.idx, owner = {}, oi = {}; mcp.outlets.forEach(function (o, i) { owner[o[0]] = o[1]; oi[o[0]] = i; });
    var salesCol = 'Sales Before Discount' in I ? 'Sales Before Discount' : 'Sales After Discount';
    if (!('FREE_ITEM_FLAG' in I)) { I['FREE_ITEM_FLAG'] = 9999; for (var fr0 = h.r + 1; fr0 < rows.length; fr0++) if (rows[fr0]) rows[fr0][9999] = num(rows[fr0][I[salesCol]]) > 0 ? 'N' : 'Y'; }
    var keys = [], KI = {}, pos = {}, mx = null;
    for (var r = h.r + 1; r < rows.length; r++) {
      var x = rows[r]; if (!x) continue;
      var p = norm(x[I['POS_CODE']]), d = toDate(x[I['ORDER_DT']]); if (!p || !d || !isMixPos(p)) continue;
      if (!mx || d > mx) mx = d;
      var s = num(x[I[salesCol]]); if (!s) continue;
      var k = (norm(x[I['SUB_DIVISION']]) || 'Khác') + '\u0001' + (norm(x[I['BRAND_DESC']]) || 'Khác') + '\u0001' + (norm(x[I['DMS OBJ']]) || 'Khác');
      var ki = KI[k]; if (ki == null) { ki = KI[k] = keys.length; keys.push(k); }
      var P = pos[p] || (pos[p] = { s: {}, a: {}, o: {}, m: [0, 0, 0, 0, 0] }), day = d.getDate();
      P.m[4] += s;
      if (s > 0 && norm(x[I['FREE_ITEM_FLAG']]) !== 'Y' && norm(x[I['MOQ_FLAG']]) === 'Y') { var on2 = norm(x[I['ORDER_NUM']]) || (outletKey(x[I['OUTLET_CODE']]) + '|' + day), oo = P.o[on2] || (P.o[on2] = { c: /On Premise/i.test(norm(x[I['x_msc_business_type_l1']])) ? 1 : 0, it: {} }); oo.it[norm(x[I['ITEM_CODE']]) || norm(x[I['ITEM_DESC']])] = 1; P.m[3] += s; }
      var arr = P.s[ki] || (P.s[ki] = []); arr[day] = (arr[day] || 0) + s;
      var oc = outletKey(x[I['OUTLET_CODE']]);
      if (s > 0 && norm(x[I['FREE_ITEM_FLAG']]) !== 'Y' && owner[oc] === p) { var A = P.a[ki] || (P.a[ki] = {}), idx = oi[oc]; if (A[idx] == null || day < A[idx]) A[idx] = day; }
    }
    var out = {};
    for (var pp in pos) { var Q = pos[pp], o = { s: {}, a: {}, m: [0, 0, 0, Math.round(Q.m[3] / 1000), Math.round(Q.m[4] / 1000)] };
      for (var on3 in Q.o) { var q3 = Q.o[on3]; o.m[q3.c]++; o.m[2] += Object.keys(q3.it).length; }
      for (var k1 in Q.s) { var a1 = Q.s[k1], v = []; for (var dd = 1; dd <= 31; dd++) v.push(Math.round((a1[dd] || 0) / 1000)); while (v.length && !v[v.length - 1]) v.pop(); o.s[k1] = v.join(','); }
      for (var k2 in Q.a) { var A2 = Q.a[k2], l = []; for (var ii in A2) l.push(+ii, A2[ii]); o.a[k2] = l; }
      out[pp] = o; }
    return { month: mx ? ymd(mx).slice(0, 7) : '', keys: keys, pos: out };
  }
  /* Hội viên doanh nhân: danh sách KH + chỉ tiêu nền; nhãn hàng theo phân loại KH; KH tham gia Combo */
  function parseHV(rows, st) { var h = headerIndex(rows, ['Mã KH', 'Phân loại KH', 'Chỉ tiêu nền']), I = h.idx, out = [], month = '', PM = {}, NM = {};
    if (I['Poscode'] == null && st) { (st.mcp && st.mcp.outlets || []).forEach(function (o) { PM[o[0]] = o[1]; }); var OH = {}; (st.hv && st.hv.list || []).forEach(function (x) { OH[x[0]] = x[1]; }); for (var q = h.r + 1; q < rows.length; q++) { var y = rows[q]; if (y && OH[outletKey(y[I['Mã KH']])]) NM[norm(y[I['SM Name']])] = OH[outletKey(y[I['Mã KH']])]; } }
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue; var c = outletKey(x[I['Mã KH']]), p = norm(x[I['Poscode']]) || PM[c] || NM[norm(x[I['SM Name']])] || ''; if (!c || !p) continue; if (!month) month = norm(x[I['Month']]);
      out.push([c, p, norm(x[I['Tên KH']]), norm(x[I['Phân loại KH']]), Math.round(num(x[I['Chỉ tiêu nền']]))]); }
    return { month: month, list: out }; }
  /* Chỉ tiêu doanh số theo KH × Sub_div (nghìn đồng): [chỉ tiêu, SO M-1, SO M-2, SO M-3] */
  function parseCTKH(rows) { var h = headerIndex(rows, ['Outlet code', 'Sub division', 'Target current month']), I = h.idx, o = {}, n = 0;
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue; var p = norm(x[I['Pos code']]), c = outletKey(x[I['Outlet code']]), su = norm(x[I['Sub division']]); if (!c || !su || !isMixPos(p)) continue;
      var a = [num(x[I['Target current month']]), num(x[I['SO M-1']]), num(x[I['SO M-2']]), num(x[I['SO M-3']])]; if (!a.some(function (v) { return v; })) continue;
      var O = o[c] || (o[c] = {}), b = O[su] || (O[su] = [0, 0, 0, 0]); for (var i = 0; i < 4; i++) b[i] += a[i]; n++; }
    for (var c2 in o) for (var s2 in o[c2]) o[c2][s2] = o[c2][s2].map(function (v) { return Math.round(v); });
    return { ct: o, rows: n }; }
  function parseHVB(rows) { var h = headerIndex(rows, ['Mã KH', 'Nhãn hàng', 'Phân loại nhãn hàng']), I = h.idx, m = {};
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue; var cl = norm(x[I['Phân loại KH']]), b = norm(x[I['Nhãn hàng']]); if (!cl || !b) continue; (m[cl] || (m[cl] = {}))[b] = norm(x[I['Phân loại nhãn hàng']]); }
    return m; }
  function parseCombo(rows) { var h = headerIndex(rows, ['OUTLET_CD', 'PROMO_ID', 'PROMO_GROUP']), I = h.idx, pr = {}, out = [], month = '';
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue; var c = outletKey(x[I['OUTLET_CD']]), id = norm(x[I['PROMO_ID']]); if (!c || !id) continue; if (!month) month = norm(x[I['Month']]);
      if (!pr[id]) pr[id] = { name: norm(x[I['PROMOTION_NAME']]), group: norm(x[I['PROMO_GROUP']]) };
      if (!/^\d+$/.test(c)) continue; out.push([c, norm(x[I['Poscode']]), id, norm(x[I['FREQ']]), norm(x[I['OUTLET']]), I['TRẠNG THÁI THAM GIA'] != null ? norm(x[I['TRẠNG THÁI THAM GIA']]) : '']); }
    return { month: month, promos: pr, list: out }; }
  /* Gắn kết (tăng trưởng) & Sản phẩm tập trung: danh sách KH × chương trình, điều kiện đọc từ Detail Scheme */
  var GKS = ['gv', 'bf', 'tea', 'xx', 'mi', 'meat', 'fb', 'bia', 'ch', 'cf', 'mi2', 'hpc', 'nm', 'hmp'];
  /* Nhóm Chinsu (Cá hồi,365), Nam Ngư (Cao cấp,STK,OTLS,Đệ II 800), HNCS, Nước tương – đối chiếu khớp 2.730/2.730 KH với file GK T11 */
  var GK_NM = /^(Nước mắm Chinsu Cá (Hồi|Cơm Biển Đông( 365| VIP)?)|Nước mắm Nam Ngư (Đệ II|Nhãn Vàng|Chai thủy tinh|siêu tiết kiệm( Can)?)|Nước chấm Nam Ngư pha sẵn|Hạt nêm Chinsu( Ngọt Thanh| siêu tiết kiệm)?|Nước tương (Tam Thái Tử (Nhất|Nhị) Ca|Chinsu (Nấm|Tỏi ớt)))$/i;
  /* T12: Gia vị nhóm tập trung = DHCS, NCNN pha sẵn, NMNN siêu tiết kiệm, NT TTT Nhị Ca, HNCS; Mì = Omachi (trừ sườn/bò/spa gói) + Kokomi (trừ 65gr gói); HMP = ngành Home Care */
  var GK_NM12 = /^(Dầu Hào Chinsu|Nước chấm Nam Ngư pha sẵn|Nước mắm Nam Ngư siêu tiết kiệm( Can)?|Nước tương Tam Thái Tử Nhị Ca|Hạt nêm Chinsu( Ngọt Thanh| siêu tiết kiệm)?)$/i;
  function gkIdx(sub, br, obj, ds, ym) { var o = [], t12 = ym >= '2026-12';
    if (sub === 'Seasoning') o.push(0); if ((t12 ? GK_NM12 : GK_NM).test(obj)) o.push(12); if (t12 && sub === 'Home Care') o.push(13); if (/b'?fast/i.test(br)) o.push(1); if (/tea\s*365/i.test(br) || /tea\s*365/i.test(ds)) o.push(2);
    if (/^xúc xích cao bồi xốt lắc$/i.test(obj) || /tiệt trùng ponnie/i.test(ds)) o.push(3);
    if (sub === 'Convenience Foods') o.push(4); if (sub === 'Processed Meats') o.push(5); if (sub && sub !== 'Processed Meats' && sub !== 'Home Care') o.push(6);
    if (sub === 'Beer') o.push(7); if (/^chant/i.test(br)) o.push(8); if (/^chant|^joins?$/i.test(br)) o.push(11); if (sub === 'Coffee') o.push(9);
    var goi = /\d+\s*gói\s*x/i.test(ds);
    if ((br === 'Omachi' && !(goi && /sườn|bò|spa/i.test(ds))) || (br === 'Kokomi' && (t12 ? !(goi && /kokomi 65/i.test(obj + ' ' + ds)) : (/kokomi (đại )?(90|75)/i.test(ds) && goi && !/hộp/i.test(ds))))) o.push(10);
    return o; }
  function pgScope(t) { t = String(t || '').toLowerCase();
    if (/hncs|nhóm chinsu/.test(t)) return 'nm';
    if (/omachi/.test(t)) return 'mi2'; if (/sản phẩm bia/.test(t)) return 'bia'; if (/(chanté|chante)\s*,\s*joins/.test(t)) return 'hpc'; if (/chanté|chante/.test(t)) return 'ch'; if (/hóa mỹ phẩm|home\s*&\s*personal/.test(t)) return 'hmp'; if (/cà phê/.test(t)) return 'cf';
    if (/foods\s*&\s*beverages|kệ chinsu/.test(t)) return 'fb'; if (/thịt chế biến/.test(t)) return 'meat'; if (/xúc xích/.test(t)) return 'xx'; if (/tea\s*365/.test(t)) return 'tea';
    if (/b'fast|ngũ cốc/.test(t)) return 'bf'; if (/gia vị/.test(t)) return 'gv'; if (/mì/.test(t)) return 'mi'; return ''; }
  function parsePG(rows, kind) { var gk = kind === 'gkt', h = gk ? headerIndex(rows, ['Outlet Code', 'Tên Chương trình', 'Chỉ tiêu doanh số']) : headerIndex(rows, ['OUTLET_CODE', 'Tên Chương Trình', 'Detail Scheme']), I = h.idx;
    var cO = gk ? 'Outlet Code' : 'OUTLET_CODE', cN = gk ? 'Outlet Name' : 'OUTLET', cP = gk ? 'Tên Chương trình' : 'Tên Chương Trình', PI = {}, progs = [], list = [], names = {}, month = '';
    var nb = function (re, t) { var m = String(t).match(re); return m ? +m[1].replace(/,/g, '') : 0; };
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue; var c = outletKey(x[I[cO]]), pn = norm(x[I[cP]]), p = norm(x[I['Poscode']]); if (!c || !pn || !p) continue; if (!month) month = norm(x[I['Tháng']]);
      var pi = PI[pn]; if (pi == null) { var sc = norm(x[I['Detail Scheme']]), bp = sc.match(/từ tháng (\d+)\/\d+ đến tháng (\d+)\/\d+/);
        pi = PI[pn] = progs.length; progs.push({ name: pn, scheme: sc, scope: pgScope(sc) || pgScope(pn), min: nb(/tối thiểu\s*([\d,.]+)/i, sc), pct: nb(/từ\s*(\d+)\s*%/i, sc), mult: nb(/tặng thưởng\s*([\d.]+)\s*lần/i, sc), flat: nb(/tặng thưởng\s*([\d,.]+)\s*điểm\s*\/\s*khách hàng/i, sc) || nb(/tặng thưởng\s*([\d,]{5,})\s*điểm\s*,/i, sc), tiers: (function () { var t = [], re = /Mức\s*\d+\s*:\s*đạt từ\s*(\d+)\s*%[^\n]*?tặng thưởng\s*([\d.]+)\s*lần/gi, m; while ((m = re.exec(sc))) t.push([+m[1], +m[2]]); return t.length > 1 ? t : null; })(), cap: nb(/tối đa[^:]*:\s*([\d,.]+)\s*điểm/i, sc), bp: bp ? 'T' + bp[1] + '–T' + bp[2] : '' }); }
      if (!names[c]) names[c] = norm(x[I[cN]]);
      list.push(gk ? [c, p, pi, Math.round(num(x[I['Chỉ tiêu doanh số']]))] : [c, p, pi]); }
    return { kind: gk ? 'gk' : 'tt', month: month, progs: progs, list: list, names: names }; }
  /* Cáp trần hội viên: DS tính thưởng từng SKU trọng yếu tối đa 115% chỉ tiêu của KH */
  var CAPMAP = {'01PH00075': '4081', '02KK00313': '0062', '02KK00321': '0868', '02KK00360': '0958', '02KK00369': '1320', '02KK00420': '4006', '02KK00439': '4439', '02KK00463': '4581', '02OM00338': '0058', '02OM00381': '0366', '02OM00446': '1183', '02OM00447': '1210', '02OM00618': '3490', '02OM00770': '4347', '02OM00771': '4355', '02OM00772': '3943', '02OM00773': '4356', '02OM00774': '4368', '02OM00775': '1187', '02OM00785': '4465', '02OM00794': '4467', '02OM00857': '4574', '02OM00858': '4575', '02OM00859': '4576', '02OM00860': '0846', '02OM00862': '4578', '02OM00871': '4600', '02OM00940': '4793', '02OM00960': '4862', '02OM00961': '4863', '02OM00962': '4864', '02TB00047': '4812', '02TB00048': '4813', '02XX00090': '0966', '02XX00116': '2245', '02XX00132': '3128', '02XX00167': '4015', '02XX00168': '4016', '02XX00194': '4240', '02XX00203': '4381', '02XX00205': '4382', '02XX00214': '4475', '02XX00215': '4487', '02XX00223': '3976', '02XX00224': '3977', '02XX00225': '3978', '02XX00226': '3979', '02XX00227': '3980', '02XX00228': '3981', '02XX00238': '4641', '02XX00244': '4691', '02XX00252': '4698', '02XX00253': '4699', '02XX00281': '4784', '02XX00282': '4785', '02XX00321': '4819', '02XX00322': '4967', '02XX00326': '4944', '03CA00015': '0315', '03HG00134': '2157', '03HG00156': '1172', '03HG00196': '4021', '03HG00244': '4860', '03HG00252': '1172', '03MR00001': '1147', '03MR00006': '1150', '03MR00011': '3949', '03NM00601': '0880', '03NM00731': '2271', '03NM00741': '3939', '03NM00787': '0013', '03NM00789': '0259', '03NM00797': '0259', '03NM00870': '4657', '03NM00928': '0002', '03NM00929': '2271', '03NM00931': '4657', '03NM00933': '0321', '03NM00936': '0015', '03NM00938': '0235', '03NM00981': '0014', '03NM00984': '0880', '03NM00986': '0002', '03NM00987': '2271', '03NT00380': '0035', '03NT00497': '2109', '03NT00499': '2111', '03NT00537': '0037', '03OS00011': '4259', '03OS00014': '4565', '03OT00316': '0344', '03OT00381': '0344', '03OT00413': '4553', '03OT00414': '4554', '03OT00547': '0048', '03OT00558': '1141', '03SA00009': '5037', '04HP00052': '4319', '04HP00296': '4159', '04HP00329': '4148', '04HP00330': '4149', '04HP00332': '4151', '04HP00334': '4156', '04HP00335': '4157', '04HP00336': '4158', '04HP00337': '3487', '04HP00339': '4177', '04HP00341': '4179', '04HP00342': '4180', '04HP00376': '4296', '04HP00378': '4336', '04HP00405': '4421', '04HP00410': '4453', '04HP00525': '4596', '04HP00542': '4777', '04HP00543': '4778', '04HP00553': '4318', '04HP00554': '4319', '04HP00584': '4706', '04HP00636': '4706', '04HP00637': '4296', '04HP00638': '4336', '08BI00081': '1278', '08CF00453': '0096', '08CF00453Z': '0096', '08CF00456': '0080', '08CF00897': '1169', '08CF00945': '0097', '08CF00951': '0080', '08CF00953': '0955', '08CF00955': '0307', '08CF00979': '0080', '08TL00085': '4418', '08TL00086': '4435', '08TL001': '0166', '08TL00111': '0166', '08TR00010': '3946', '08TR00042': '4883', '08TR00049': '4981', '08TR00056': '4883', '08TR00057': '4885', '08VH00078': '2232', '08VH028': '0155', '08VH039': '0161', '09NC00130': '0142', '09NC00132': '0146', '09SN00017': '4205'}; /* CV 565: mã hàng → Mã STD (đối chiếu file RAW TRACKING CAP TRẦN 20/12) */
  function parseCap(rows) { var h = headerIndex(rows, ['Mã KH', 'Mã STD', 'Cap (115% chỉ tiêu)']), I = h.idx, std = [], SI = {}, names = {}, kh = {}, month = '', rate = 1.15;
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue; var c = outletKey(x[I['Mã KH']]), sc = norm(x[I['Mã STD']]); if (!c || !sc) continue; if (/^\d+$/.test(sc) && sc.length < 4) sc = ('0000' + sc).slice(-4); if (!month) month = norm(x[I['Month']]);
      var si = SI[sc]; if (si == null) { si = SI[sc] = std.length; std.push(sc); names[sc] = norm(x[I['STANDARD_SKU_DESCRIPTION']]); }
      var k = kh[c] || (kh[c] = { p: norm(x[I['Poscode']]), n: norm(x[I['Tên KH']]), t: [], f: [] }); k.t[si] = Math.round(num(x[I['Chỉ tiêu tháng']])); k.f[si] = Math.round(num(x[I['Thực hiện doanh số (paid, invoiced)']])); }
    for (var c2 in kh) for (var i = 0; i < std.length; i++) { kh[c2].t[i] = kh[c2].t[i] || 0; kh[c2].f[i] = kh[c2].f[i] || 0; }
    return { month: month, rate: rate, std: std, names: names, kh: kh }; }
  /* Trưng bày: danh sách KH đăng ký, bộ hình chấm (real-time), RAW P.BI */
  function parseTbdk(rows) { var h = headerIndex(rows, ['Mã CH', 'Tên chương trình', 'Mức đăng ký']), A = 0; if (!h) { h = headerIndex(rows, ['Mã CH', 'Tên CT', 'Mức ĐK']); A = 1; } var I = h.idx, out = [], kCT = A ? 'Tên CT' : 'Tên chương trình', kLv = A ? 'Mức ĐK' : 'Mức đăng ký', kNm = A ? 'Cửa hàng' : 'Tên cửa hàng';
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue; var c = outletKey(x[I['Mã CH']]), ct = norm(x[I[kCT]]); if (!c || !ct) continue;
      out.push([c, norm(x[I['Vị trí CV']]), ct, norm(x[I[kLv]]), norm(x[I[kNm]]), norm(x[I['Trạng thái']])]); }
    return { list: out }; }
  function parseMeatAD(rows) { var h = headerIndex(rows, ['OUTLET_CODE', 'SUB_DIVISION', 'Sales After Discount', 'ORDER_DT']); if (!h) return null; var I = h.idx, m = {}, mx = '';
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue; if (norm(x[I['SUB_DIVISION']]) !== 'Processed Meats') continue; var c = outletKey(x[I['OUTLET_CODE']]), d = toDate(x[I['ORDER_DT']]); if (!c || !d) continue; var dy = ymd(d), v = num(x[I['Sales After Discount']]); if (dy > mx) mx = dy; var o = m[c] || (m[c] = {}); o[dy] = (o[dy] || 0) + v; }
    for (var c2 in m) for (var d2 in m[c2]) m[c2][d2] = Math.round(m[c2][d2]); return { to: mx, month: mx.slice(0, 7), m: m }; }
  function parseTBTL(rows) { var h = headerIndex(rows, ['OUTLET_CODE', 'ITEM_CODE', 'BRAND_DESC', 'ORDER_DT']); if (!h) return null; var I = h.idx, m = {}, mx = '', sc = 'Sales Before Discount' in I ? 'Sales Before Discount' : 'Sales After Discount', cc = 'Total Cases (Sales & Promo) ' in I ? 'Total Cases (Sales & Promo) ' : 'Total Cases (Sales & Promo)';
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue; if (norm(x[I['FREE_ITEM_FLAG']]) === 'Y') continue; var c = outletKey(x[I['OUTLET_CODE']]), d = toDate(x[I['ORDER_DT']]); if (!c || !d) continue; var dy = ymd(d); if (dy > mx) mx = dy; var ic = norm(x[I['ITEM_CODE']]), br = norm(x[I['BRAND_DESC']]), xo = ic === '03MR00045', om = /^omachi$/i.test(br); if (!xo && !om) continue; var o = m[c] || (m[c] = {}), a = o[dy] || (o[dy] = [0, 0]); if (xo) a[0] += num(x[I[cc]]); if (om) a[1] += num(x[I[sc]]); }
    for (var c2 in m) for (var d2 in m[c2]) { var q = m[c2][d2]; q[0] = Math.round(q[0] * 1000) / 1000; q[1] = Math.round(q[1]); } return { to: mx, month: mx.slice(0, 7), m: m }; }
  function parseLich(rows) { var h = headerIndex(rows, ['OUTLET_CODE', 'SUB_DIVISION', 'Sales After Discount', 'ORDER_DT']); if (!h) return null; var I = h.idx, O = {}, mx = '', G = {}, SV = 'Sales Before Discount' in I ? 'Sales Before Discount' : 'Sales After Discount';
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue; var icx = norm(x[I['ITEM_CODE']]); if (icx === '97KM04232' || /^lịch.*tết/i.test(norm(x[I['ITEM_DESC']]))) { var gc = outletKey(x[I['OUTLET_CODE']]), gd = toDate(x[I['ORDER_DT']]); if (gc && gd) { var gq = G[gc] || (G[gc] = [ymd(gd), 0, norm(x[I['ORDER_NUM']])]); if (ymd(gd) < gq[0]) gq[0] = ymd(gd); gq[1] += num(x[I['Total Pieces (Sales & Promo)']]) || 1; } continue; } if (norm(x[I['FREE_ITEM_FLAG']]) === 'Y') continue; var sd = norm(x[I['SUB_DIVISION']]); if (sd === 'Processed Meats' || sd === 'Beer' || sd === 'Home Care') continue; var c = outletKey(x[I['OUTLET_CODE']]), d = toDate(x[I['ORDER_DT']]); if (!c || !d) continue; var dy = ymd(d); if (dy > mx) mx = dy; var on = norm(x[I['ORDER_NUM']]) || (c + '|' + dy), k = c + '|' + dy + '|' + on; O[k] = (O[k] || 0) + num(x[I[SV]]); }
    var m = {}; for (var k2 in O) { var p = k2.split('|'), o = m[p[0]] || (m[p[0]] = {}), a = o[p[1]] || (o[p[1]] = [0, 0]); a[0] += O[k2]; a[1] = Math.max(a[1], O[k2]); }
    for (var c2 in m) for (var d2 in m[c2]) { m[c2][d2][0] = Math.round(m[c2][d2][0]); m[c2][d2][1] = Math.round(m[c2][d2][1]); } return { to: mx, month: mx.slice(0, 7), m: m, g: G, sv: SV }; }
  function parseTbbh(rows) { var h = headerIndex(rows, ['Mã cửa hàng', 'Tên bộ hình', 'Tên CT', 'Kết quả']), I = h.idx, out = [], mx = '';
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue; var c = outletKey(x[I['Mã cửa hàng']]), ct = norm(x[I['Tên CT']]); if (!c || !ct) continue;
      var dv = x[I['Ngày chụp hình']] || x[I['Ngày đăng hình']], d = toDate(dv), dy = d ? ymd(d) : ''; if (dy > mx) mx = dy;
      out.push([c, norm(x[I['Tên vị trí công việc']]), ct, +((norm(x[I['Tên bộ hình']]).match(/(\d+)/) || [0, 0])[1]), (function () { var ai = 'Kết quả AI chấm' in I ? norm(x[I['Kết quả AI chấm']]) : ''; return /^đạt$/i.test(ai || norm(x[I['Kết quả']])) ? 1 : 0; })(), norm(x[I['Lý do không đạt']]), dy, tMin(dv), norm(x[I['Mức']]), (function () { var up = norm(x[I['Người gửi duyệt' in I ? 'Người gửi duyệt' : 'Người đăng hình']]); return up && (up === norm(x[I['NVBH']]) || up === norm(x[I['Mã NVBH']])) ? 1 : 0; })(), (function () { var kq = norm(x[I['Kết quả']]), ai = 'Kết quả AI chấm' in I ? norm(x[I['Kết quả AI chấm']]) : ''; return /chờ/i.test(kq) && !/đạt/i.test(ai) ? 1 : 0; })()]); }
    return { list: out, to: mx }; }
  function parseTbpbi(rows) { var h = headerIndex(rows, ['OUTLET_CODE', 'Nhóm chương trình', 'Số bộ hình chụp']), I = h.idx, out = [], mx = '';
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue; var c = outletKey(x[I['OUTLET_CODE']]), ct = norm(x[I['Tên chương trình']]); if (!c || !ct) continue;
      var d = toDate(x[I['Ngày chụp hình gần nhất của CT này  (tất cả nguồn ảnh)']] || x[I['Ngày chụp hình gần nhất của CT này (theo nguồn ảnh)']]), dy = d ? ymd(d) : ''; if (dy > mx) mx = dy;
      out.push([c, norm(x[I['Poscode']]), ct, norm(x[I['Nhóm chương trình']]), norm(x[I['Nguồn ảnh']]), dy, num(x[I['Số bộ hình chụp']]), num(x[I['Số bộ hình đạt']]), num(x[I['Số bộ hình rớt']]), norm(x[I['OUTLET']])]); }
    return { list: out, to: mx }; }
  /* Viếng thăm: lịch VT (DMS) và lịch sử check-in/check-out */
  function tMin(v) { if (v == null || v === '') return null; if (typeof v === 'number') { var f = v - Math.floor(v); return Math.round(f * 1440); } var m = String(v).match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/); return m ? (+m[1]) * 60 + (+m[2]) + (m[3] ? +m[3] / 60 : 0) : null; }
  function tSec(v) { if (v == null || v === '') return null; if (typeof v === 'number') return Math.round((v - Math.floor(v)) * 86400); var m = String(v).match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/); return m ? (+m[1]) * 3600 + (+m[2]) * 60 + (+(m[3] || 0)) : null; }
  function parseVsch(rows) { var h = headerIndex(rows, ['Mã Cửa hàng', 'Ngày lịch VT', 'Số phút viếng thăm']), I = h.idx, out = [], R = {}, RI = [], mx = '';
    var dist = function (t) { var m = String(t || '').match(/Khoảng cách:\s*([\d.,]+)\s*(k?m)/i); if (!m) return null; var v = parseFloat(m[1].replace(',', '.')); return /km/i.test(m[2]) ? v * 1000 : v; };
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue; var c = outletKey(x[I['Mã Cửa hàng']]), p = norm(x[I['Tên lịch']] || x[I['Tên vị trí công việc']]), d = toDate(x[I['Ngày lịch VT']]); if (!c || !p || !d) continue;
      var st = norm(x[I['Trạng thái']]), sc = /không có đơn/i.test(st) ? 1 : /có đơn/i.test(st) ? 2 : /đang|đã viếng/i.test(st) ? 3 : 0, rs = norm(x[I['Lý do không bán hàng']]), ri = 0; if (rs) { ri = R[rs]; if (ri == null) { ri = R[rs] = RI.length + 1; RI.push(rs); } }
      var vt = x[I['Ngày VT thực tế']], vd = vt ? toDate(vt) : null; if (vd && ymd(vd) > mx) mx = ymd(vd);
      out.push([c, p, ymd(d), sc, tMin(vt), num(x[I['Số lần viếng thăm']]), num(x[I['Số phút viếng thăm']]), dist(x[I['Tọa độ bắt đầu']]), dist(x[I['Tọa độ kết thúc']]), /yes/i.test(norm(x[I['VT Trái tuyến']])) ? 1 : 0, ri, norm(x[I['Mã Nhóm CH']])]); }
    return { to: mx, list: out.filter(function (q) { return !mx || q[2] <= mx; }), reasons: RI }; }
  function parseRt(rows) { var h = headerIndex(rows, ['Mã SO', 'Ngày tạo đơn', 'Mã cửa hàng', 'Tổng SL (ĐVT Lẻ)']), I = h.idx, L = [], D = {}, last = '';
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue; var so = norm(x[I['Mã SO']]), oc = norm(x[I['Mã cửa hàng']]); if (!so || !oc) continue; if (/hủy|huỷ/i.test(norm(x[I['Trạng thái']]))) continue;
      var t = norm(x[I['Ngày tạo đơn']]), m = /(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}:\d{2}))?/.exec(t), d = m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : ''; if (!d) { var dt = toDate(x[I['Ngày tạo đơn']]); if (dt) d = ymd(dt); } if (!d) continue; D[d] = (D[d] || 0) + 1; if (m && m[4] && (d + ' ' + m[4]) > last) last = d + ' ' + m[4];
      L.push([so, oc, norm(x[I['Mã NVBH']]), norm(x[I['Tên NVBH']]), /^y/i.test(norm(x[I['Khuyến mại']])) ? 1 : 0, norm(x[I['Mã sản phẩm']]), norm(x[I['Tên sản phẩm']]), num(x[I['Tổng SL (ĐVT Lẻ)']]), num(x[I['Thành tiền']]), num(x[I['Tổng tiền']]), d]); }
    var dd = Object.keys(D).sort(); return { list: L, date: dd[dd.length - 1] || '', days: dd, last: last }; }
  function parseVhis(rows, prev) { var h = headerIndex(rows, ['Ngày VT thực tế', 'Loại VT', 'Trạng thái VT', 'Khoảng cách']), I = h.idx, V = {};
    (prev && prev.list || []).forEach(function (q) { V[q[0] + '|' + q[1] + '|' + q[2] + '|' + q[3]] = q; });
    var days = {}, cur = {};
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue; var p = norm(x[I['Tên vị trí công việc']]), c = outletKey(x[I['Mã cửa hàng']]), d = toDate(x[I['Ngày VT thực tế']]); if (!p || !c || !d) continue; var dy = ymd(d); days[dy] = 1;
      var ln = +((norm(x[I['Ghi chú']]).match(/lần\s*(\d+)/i) || [0, 1])[1]), k = p + '|' + c + '|' + dy + '|' + ln, o = cur[k] || (cur[k] = [p, c, dy, ln, null, null, 0, null, null, 0, 0, 0]);
      var tp = norm(x[I['Loại VT']]), ts = tSec(x[I['Ngày tạo']]), ds = num(x[I['Khoảng cách']]);
      if (/check\s*out/i.test(tp)) { o[5] = ts; o[8] = ds; var st = norm(x[I['Trạng thái VT']]); o[9] = /không/i.test(st) ? 1 : /có đơn/i.test(st) ? 2 : 0; } else { o[4] = ts; o[7] = ds; }
      if (/có/i.test(norm(x[I['Trái tuyến']]))) o[10] = 1; if (/có/i.test(norm(x[I['QR Visit']]))) o[11] = 1; }
    for (var k2 in V) if (days[V[k2][2]]) delete V[k2];
    for (var k3 in cur) { var o2 = cur[k3]; o2[6] = o2[4] != null && o2[5] != null ? Math.round((o2[5] - o2[4]) / 6) / 10 : null; V[k3] = o2; }
    var list = Object.keys(V).map(function (k) { return V[k]; }); list.sort(function (a, b) { return a[2] < b[2] ? -1 : a[2] > b[2] ? 1 : (a[4] || 0) - (b[4] || 0); });
    return { list: list, to: list.reduce(function (m, q) { return q[2] > m ? q[2] : m; }, '') }; }
  /* Chỉ tiêu thưởng Kokomi 90 theo mã SM */
  /* Mẫu ngắn: Mã Tuyến | Mã NV | Tên NV | Thưởng Kokomi 90 … / Chỉ tiêu (đơn vị nghìn đồng) */
  function kkmAlt(rows) {
    var h = headerIndex(rows, ['Mã NV', 'Tên NV']); if (!h) return null;
    var col = -1, hasK = false;
    for (var r = h.r; r < Math.min(rows.length, h.r + 3); r++) (rows[r] || []).forEach(function (c, i) { c = norm(c); if (/kokomi/i.test(c)) hasK = true; if (col < 0 && /^chỉ tiêu$/i.test(c)) col = i; });
    if (!hasK || col < 0) return null;
    return { h: h, col: col };
  }
  function parseKKM(rows) {
    var alt = kkmAlt(rows);
    if (alt) {
      var J = alt.h.idx, sm2 = {}, vals = [];
      for (var q = alt.h.r + 1; q < rows.length; q++) { var y = rows[q]; if (!y) continue; var cd = norm(y[J['Mã NV']]), v = num(y[alt.col]); if (!cd || !/\./.test(cd) || !v) continue; vals.push(v); sm2[cd] = { t1: v, name: norm(y[J['Tên NV']]), ship: (norm(y[J['Mã Tuyến']]).match(/KF\d{4}/) || [''])[0] }; }
      var unit = vals.length && Math.max.apply(null, vals) < 1e6 ? 1000 : 1;
      for (var c3 in sm2) { sm2[c3].t1 = Math.round(sm2[c3].t1 * unit); sm2[c3].t2 = Math.round(sm2[c3].t1 * BONUS.kkm.l2pct); }
      return { sm: sm2, title: 'Chỉ tiêu thưởng Kokomi 90 (nước, xào) · tính từ 15/10' };
    }
    var h = headerIndex(rows, ['SM CODE', 'Chỉ tiêu thưởng', 'Mức 2']); if (!h) throw new Error('Không nhận ra file chỉ tiêu Kokomi');
    var I = h.idx, sm = {}, title = norm((rows[0] || [])[0]);
    for (var r = h.r + 1; r < rows.length; r++) { var x = rows[r]; if (!x) continue; var c = norm(x[I['SM CODE']]); if (!c) continue;
      sm[c] = { t1: Math.round(num(x[I['Chỉ tiêu thưởng']])), t2: Math.round(num(x[I['Mức 2']])), name: norm(x[I['SM NAME']]), ship: norm(x[I['Shipto']]) }; }
    return { sm: sm, title: title };
  }
  /* Doanh số: tính toàn bộ chỉ số thực đạt theo POS */
  function computeSales(rows, mcp) {
    var h = headerIndex(rows, ['POS_CODE', 'ORDER_NUM', 'MOQ_FLAG']); if (!h) throw new Error('Không nhận ra file Data doanh số');
    var I = h.idx, owner = {};
    var typeOf = {};
    var nwOwner = {}; (mcp.nw || []).forEach(function (o) { nwOwner[o[0]] = o[1]; });
    mcp.outlets.forEach(function (o) { owner[o[0]] = o[1]; typeOf[o[0]] = o[4] === 'ON' ? 'Kênh ON' : 'OFF – ' + ({ 'LẺ': 'Lẻ', 'VIPSI': 'VIP Sỉ' }[o[8]] || o[8] || 'Lẻ'); });
    var SET7 = {}; mcp.outlets.forEach(function (o) { if (o[4] === 'ON' && on7Of(o[9])) SET7[o[0]] = 1; });
    var ITL = [], ITN = [], ITI = {}, BD = [], BDI = {}, P = {}, od = {}, maxD = null, minD = null, nameAt = {}, RU = rulesFor(salesMonth(rows)), tetB = {}, CBO = {}, IMT = {}, F2X = {};
    var sadCol = 'Sales After Discount' in I ? 'Sales After Discount' : null, casCol = 'Total Cases (Sales & Promo) ' in I ? 'Total Cases (Sales & Promo) ' : 'Total Cases (Sales & Promo)';
    var pcsCol = 'Total Pieces (Sales & Promo) ' in I ? 'Total Pieces (Sales & Promo) ' : ('Total Pieces (Sales & Promo)' in I ? 'Total Pieces (Sales & Promo)' : null);
    var salesCol = 'Sales Before Discount' in I ? 'Sales Before Discount' : 'Sales After Discount';
    if (!('FREE_ITEM_FLAG' in I)) { I['FREE_ITEM_FLAG'] = 9999; for (var fr0 = h.r + 1; fr0 < rows.length; fr0++) if (rows[fr0]) rows[fr0][9999] = num(rows[fr0][I[salesCol]]) > 0 ? 'N' : 'Y'; }
    for (var r = h.r + 1; r < rows.length; r++) {
      var x = rows[r]; if (!x) continue;
      var p = norm(x[I['POS_CODE']]), d = toDate(x[I['ORDER_DT']]);
      if (!p || !d || !isMixPos(p)) continue;
      var key = ymd(d);
      if (!maxD || d > maxD) maxD = d; if (!minD || d < minD) minD = d;
      var nm = norm(x[I['SM_NAME']]);
      if (nm && (!nameAt[p] || key >= nameAt[p].d)) nameAt[p] = { d: key, name: nm, ss: norm(x[I['SS NAME']]) };
      var A = P[p] || (P[p] = { ob: {}, os: {}, bn: { kkm: 0, meatA: 0, m1: 0, m2: 0, m3: 0, ord: {}, cbx: {}, hm: {} }, ha: {}, h: {}, sales: 0, daily: {}, cat: {}, grp: {}, ord: {}, pcd: {}, act: {}, offMcpSales: 0 });
      var s = num(x[I[salesCol]]);
      A.sales += s; A.daily[key] = (A.daily[key] || 0) + s;
      var objT = norm(x[I['DMS OBJ']]), subT = norm(x[I['SUB_DIVISION']]); if (isTea(objT, subT)) A.teaS = (A.teaS || 0) + s;
      if (subT === 'Home Care' && B12.hpcBrands.test(norm(x[I['BRAND_DESC']]))) A.hpcS = (A.hpcS || 0) + s; if (subT === 'Processed Meats' && !B12.meatExcl.test(norm(x[I['ITEM_DESC']]))) A.meatS = (A.meatS || 0) + s; if (subT === 'Seasoning' && B12.gvObj.test(objT)) A.gvS = (A.gvS || 0) + s;
      if (s > 0 && norm(x[I['FREE_ITEM_FLAG']]) !== 'Y') { var Y12 = A.b12 || (A.b12 = { hc: 0, mo: {} });
        if (subT === 'Seasoning' && B12.gvObj.test(objT)) Y12.gc = (Y12.gc || 0) + num(x[I['Total Cases (Sales & Promo) ']] != null ? x[I['Total Cases (Sales & Promo) ']] : x[I['Total Cases (Sales & Promo)']]);
        if (subT === 'Home Care' && B12.hpcBrands.test(norm(x[I['BRAND_DESC']]))) Y12.hc += num(x[I['Total Cases (Sales & Promo) ']] != null ? x[I['Total Cases (Sales & Promo) ']] : x[I['Total Cases (Sales & Promo)']]);
        if (subT === 'Processed Meats' && !B12.meatExcl.test(norm(x[I['ITEM_DESC']]))) { var mok = (norm(x[I['ORDER_NUM']]) || '') + '|' + outletKey(x[I['OUTLET_CODE']]); Y12.mo[mok] = (Y12.mo[mok] || 0) + s; } }
      var ocx = outletKey(x[I['OUTLET_CODE']]), brx = norm(x[I['BRAND_DESC']]), frx = norm(x[I['FREE_ITEM_FLAG']]) === 'Y';
      if (ocx) { var sad = sadCol ? num(x[I[sadCol]]) : s, HV = A.hv || (A.hv = {}), hv = HV[ocx] || (HV[ocx] = [0, 0, 0, 0, 0]), gi = hvgFor(key).indexOf(brx); hv[gi < 0 ? 4 : gi] += sad;
        if (sad) { var gx = gkIdx(norm(x[I['SUB_DIVISION']]), brx, norm(x[I['DMS OBJ']]), norm(x[I['ITEM_DESC']]), key.slice(0, 7)); if (gx.length) { var GK = A.gk || (A.gk = {}), ga = GK[ocx] || (GK[ocx] = GKS.map(function () { return 0; })); gx.forEach(function (j) { ga[j] += sad; }); } }
        var onx = norm(x[I['ORDER_NUM']]) || (ocx + '|' + key), co = CBO[p + '|' + onx] || (CBO[p + '|' + onx] = { p: p, oc: ocx, d: key, s: 0, to: 0, wk: 0, v: [0, 0, 0, 0, 0, 0, 0, 0] });
        if (!frx) { co.s += s; var sdv = norm(x[I['SUB_DIVISION']]), obv = norm(x[I['DMS OBJ']]), cv8 = co.v; if (sdv !== 'Beer' && !(sdv === 'Home Care' && brx === 'NET')) cv8[0] += s; if (/^(Omachi|Vinacafe|Wake up 247|Bupnon TEA365)$/i.test(brx)) cv8[1] += s; if (sdv === 'Refreshment Drinks') cv8[2] += s; if (brx === 'Bupnon TEA365') cv8[3] += s; if (/wake up 247 amazon/i.test(obv)) cv8[4] += s; if (sdv === 'Seasoning') cv8[5] += s; if (/nam ngư siêu tiết kiệm/i.test(obv)) cv8[6] += s; if (/tam thái tử nhị ca/i.test(obv)) cv8[7] += s; } else { var dsx = norm(x[I['ITEM_DESC']]), q = Math.round(num(x[I[casCol]]) * packQty(dsx)); if (/tương ớt/i.test(dsx) && /250\s*gr/i.test(dsx)) co.to += q; else if (/wake up 247/i.test(dsx)) co.wk += q; } }
      if (ocx && !frx && s > 0 && !/cancel/i.test(norm(x[I['STATUS_CD']]))) { var onm = norm(x[I['ORDER_NUM']]) || (ocx + '|' + key), OL = A.ol || (A.ol = {}), olo = OL[onm] || (OL[onm] = { oc: ocx, d: key, s: 0, it: {} }), icd = norm(x[I['ITEM_CODE']]); olo.s += s; if (icd) { var ii = ITI[icd]; if (ii == null) { ii = ITI[icd] = ITL.length; ITL.push(icd); ITN.push(norm(x[I['ITEM_DESC']])); } var ln = olo.it[ii] || (olo.it[ii] = [0, 0, 0]); ln[0] += num(x[I[casCol]]); ln[1] += s; ln[2] += sadCol ? num(x[I[sadCol]]) : s; } }
      if ('STATUS_CD' in I) { var stc = norm(x[I['STATUS_CD']]) || 'Khác', ST = A.stt || (A.stt = {}); ST[stc] = (ST[stc] || 0) + s; }
      var oc = outletKey(x[I['OUTLET_CODE']]);
      var inMcp = owner[oc] === p; if (!inMcp) A.offMcpSales += s; else { A.os[oc] = (A.os[oc] || 0) + s;
        if (s) { var bk = (norm(x[I['SUB_DIVISION']]) || 'Khác') + '\u0001' + (norm(x[I['BRAND_DESC']]) || 'Khác'), bi = BDI[bk]; if (bi == null) { bi = BDI[bk] = BD.length; BD.push(bk); } var ob = A.ob[oc] || (A.ob[oc] = {}); ob[bi] = (ob[bi] || 0) + s; } }
      var cs2 = norm(x[I['SUB_DIVISION']]) || 'Khác'; A.cat[cs2] = (A.cat[cs2] || 0) + s; if (cs2 === 'Convenience Foods') { var DM = A.dmi || (A.dmi = {}); DM[key] = (DM[key] || 0) + s; }
      if (s) { var hk2 = cs2 + '\u0001' + (norm(x[I['BRAND_DESC']]) || 'Khác') + '\u0001' + (norm(x[I['DMS OBJ']]) || 'Khác'); A.h[hk2] = (A.h[hk2] || 0) + s;
        if (s > 0 && norm(x[I['FREE_ITEM_FLAG']]) !== 'Y' && inMcp) { (A.ha[hk2] || (A.ha[hk2] = {}))[oc] = 1; } }
      var g = inMcp ? typeOf[oc] : 'Ngoài MCP'; A.grp[g] = (A.grp[g] || 0) + s;
      var on = norm(x[I['ORDER_NUM']]), chx = /On Premise/i.test(norm(x[I['x_msc_business_type_l1']])) ? 'on' : 'off';
      var imc = norm(x[I['ITEM_CODE']]); if (imc) { var imv = IMT[imc] || (IMT[imc] = [norm(x[I['DMS OBJ']]), null, norm(x[I['ITEM_DESC']])]); if (s > 0 && norm(x[I['FREE_ITEM_FLAG']]) !== 'Y' && norm(x[I['MOQ_FLAG']]) === 'Y' && pcsCol) { var imp = num(x[I[pcsCol]]); if (imv[1] == null || imp < imv[1]) imv[1] = imp; } }
      if (s > 0 && norm(x[I['FREE_ITEM_FLAG']]) !== 'Y' && norm(x[I['MOQ_FLAG']]) === 'Y') { var okey = on || (oc + '|' + key), KO = A.kx || (A.kx = {}), ko = KO[okey] || (KO[okey] = { c: chx, oc: oc, d: key, it: {}, bv: {}, sb: {}, s: [0, 0, 0, 0] }), ty = cs2 === 'Processed Meats' ? 2 : cs2 === 'Beer' ? 1 : 0;
        var itk = norm(x[I['ITEM_CODE']]) || norm(x[I['ITEM_DESC']]); ko.it[itk] = ty; ko.sb[itk] = cs2 + '\u0001' + (norm(x[I['BRAND_DESC']]) || 'Khác') + '\u0001' + (norm(x[I['DMS OBJ']]) || 'Khác'); ko.s[0] += s; if (ty === 0) ko.s[1] += s; if (ty === 2) ko.s[2] += s; if (cs2 === 'Refreshment Drinks') { ko.bv[norm(x[I['ITEM_CODE']]) || norm(x[I['ITEM_DESC']])] = 1; ko.s[3] += s; } }
      if (on) { var dd = A.ord[key] || (A.ord[key] = { off: {}, on: {} }); dd[chx][on] = 1; A.pcd[oc + '|' + key] = 1; }
      if (oc && s > 0 && norm(x[I['FREE_ITEM_FLAG']]) !== 'Y') { var ODD = A.odd || (A.odd = {}); (ODD[key] || (ODD[key] = {}))[oc] = 1; }
      if (inMcp && s > 0 && norm(x[I['FREE_ITEM_FLAG']]) !== 'Y') A.act[oc] = 1;
      var objB = norm(x[I['DMS OBJ']]), freeB = norm(x[I['FREE_ITEM_FLAG']]) === 'Y', B = A.bn;
      if (cs2 === 'Processed Meats' && !BONUS.meatExcl.test(norm(x[I['ITEM_DESC']]))) B.meatA += s;
      if (!freeB && s > 0) {
        if (BONUS.kkm.objs.indexOf(objB) >= 0 && key >= BONUS.kkm.from && key <= BONUS.kkm.to) B.kkm += s;
        if (BONUS.m1.objs.indexOf(objB) >= 0) B.m1 += s;
        if (BONUS.m2.objs.indexOf(objB) >= 0) B.m2 += s;
        if (BONUS.m3.objs.indexOf(objB) >= 0) B.m3 += s;
        if (oc && /^homey$/i.test(brx)) B.hm[oc] = 1;
        var cps = CAPMAP[norm(x[I['ITEM_CODE']])]; if (cps && oc) { var CP = A.cap || (A.cap = {}), cpo = CP[oc] || (CP[oc] = {}); cpo[cps] = (cpo[cps] || 0) + (sadCol ? num(x[I[sadCol]]) : s); }
        var icx = norm(x[I['ITEM_CODE']]), dcx = norm(x[I['ITEM_DESC']]); if (oc && (icx === '03MR00045' || /mỹ vị/i.test(dcx))) { var cq = num(x[I['Total Cases (Sales & Promo) ']] != null ? x[I['Total Cases (Sales & Promo) ']] : x[I['Total Cases (Sales & Promo)']]) * packOf(dcx), ck = (on || oc + '|' + key), cc = B.cbx[ck] || (B.cbx[ck] = { oc: oc, q: 0 }); cc.q += cq; }
        var isN = BONUS.nmcc.objs.indexOf(objB) >= 0, isX = BONUS.xot.objs.indexOf(objB) >= 0;
        if ((isN || isX) && on && oc) { var bo = B.ord[on] || (B.ord[on] = { oc: oc, n: 0, x: 0 });
          if (isN) bo.n += s; if (isX) bo.x += num(x[I['Total Cases (Sales & Promo) ']] != null ? x[I['Total Cases (Sales & Promo) ']] : x[I['Total Cases (Sales & Promo)']]) * packOf(norm(x[I['ITEM_DESC']])); }
      }
      if (!inMcp && nwOwner[oc] === p) { var NW = A.nw || (A.nw = {}), nv = NW[oc] || (NW[oc] = [0, 0, 0]); nv[0] += s;
        if (norm(x[I['FREE_ITEM_FLAG']]) !== 'Y' && norm(x[I['MOQ_FLAG']]) === 'Y' && norm(x[I['DMS OBJ']]) && num(x[I['Total Cases (Sales & Promo) ']] != null ? x[I['Total Cases (Sales & Promo) ']] : x[I['Total Cases (Sales & Promo)']]) > 0) { nv[1] = 1; if (norm(x[I['DMS OBJ']]) === FOCUS1_OBJ) nv[2] = 1; } }
      if (!inMcp) continue;
      if (norm(x[I['FREE_ITEM_FLAG']]) === 'Y' || norm(x[I['MOQ_FLAG']]) !== 'Y') continue;
      var obj = norm(x[I['DMS OBJ']]); if (!obj) continue;
      if (num(x[I['Total Cases (Sales & Promo) ']] != null ? x[I['Total Cases (Sales & Promo) ']] : x[I['Total Cases (Sales & Promo)']]) <= 0) continue;
      var item = norm(x[I['ITEM_CODE']]), sub = norm(x[I['SUB_DIVISION']]);
      var ch = /On Premise/i.test(norm(x[I['x_msc_business_type_l1']])) ? 'ON' : 'OFF';
      var k = p + '|' + oc + '|' + key;
      var o = od[k] || (od[k] = { p: p, oc: oc, ch: ch, items: {}, f1: false, f2: false, rd: false });
      if (sub === 'Refreshment Drinks') o.rd = true;
      if (RU.noTea && isTea(obj, sub)) continue;
      o.items[item] = sub; if (obj === FOCUS1_OBJ) o.tea = true;
      if (RU.f1 === 'nn') { var dsc = norm(x[I['ITEM_DESC']]); if (obj === 'Nước mắm Nam Ngư' && /(500|750|900)\s*ml/i.test(dsc)) o.f1 = true; if (obj === 'Nước khoáng Vivant' && /490\s*ml/i.test(dsc)) o.f2 = true; }
      else if (RU.f1 === 'coffee') { if (sub === 'Coffee') o.f1 = true; if (obj === FOCUS1_OBJ && /lài vị chanh/i.test(norm(x[I['ITEM_DESC']]))) o.f2 = true; }
      else if (RU.f1 === 'obj') { if (obj === FOCUS1_OBJ) o.f1 = true; if (FOCUS2_CODES.indexOf(item) >= 0) o.f2 = true; }
      else { if (TETC[item]) { var tk = p + '|' + oc; /* CV26: Chanté Tết + Tea 365 Tết trong tháng, có thể khác đơn, dòng hàng đạt MOQ */ (tetB[tk] || (tetB[tk] = {}))[TETC[item]] = 1; } if (/xương hầm cô đặc/i.test(norm(x[I['ITEM_DESC']])) && (!pcsCol || num(x[I[pcsCol]]) >= 6)) o.f2 = true; }
    }
    var res = {};
    for (var pl0 in P) if (P[pl0].ol) { var L0 = []; for (var on0 in P[pl0].ol) { var q0 = P[pl0].ol[on0]; L0.push([q0.oc, q0.d, on0, Math.round(q0.s / 1000), Object.keys(q0.it).map(Number), Object.keys(q0.it).map(function (k) { var l = q0.it[k]; return [+k, Math.round(l[0] * 1000) / 1000, Math.round(l[1]), Math.round(l[2])]; })]); } P[pl0].olA = L0; }
    for (var p in P) res[p] = { nw: (function (o) { var r = {}; for (var k in o || {}) r[k] = [Math.round(o[k][0] / 1000), o[k][1], o[k][2]]; return r; })(P[p].nw), ob: (function (o) { var r = {}; for (var k in o) { var a = []; for (var b in o[k]) { var v = Math.round(o[k][b] / 1000); if (v) a.push([+b, v]); } if (a.length) r[k] = a; } return r; })(P[p].ob), os: (function (o) { var r = {}; for (var k in o) { var v = Math.round(o[k] / 1000); if (v) r[k] = v; } return r; })(P[p].os), bn: (function (b) { var n = {}, xo = {}; for (var k in b.ord) { var o = b.ord[k]; if (o.n >= BONUS.nmcc.minOrder) n[o.oc] = 1; if (o.x >= BONUS.xot.minBox - 1e-6) xo[o.oc] = 1; }
        return { kkm: Math.round(b.kkm), meatA: Math.round(b.meatA), m1: Math.round(b.m1), m2: Math.round(b.m2), m3: Math.round(b.m3), nmcc: Object.keys(n).length, xot: Object.keys(xo).length, cbx: (function () { var u = {}; for (var q in b.cbx) if (b.cbx[q].q >= 2) u[b.cbx[q].oc] = 1; return Object.keys(u); })(), hm: Object.keys(b.hm || {}) }; })(P[p].bn), ha: (function (o) { var r = {}; for (var k in o) r[k] = Object.keys(o[k]); return r; })(P[p].ha), h: (function (o) { var r = {}; for (var k in o) r[k] = Math.round(o[k]); return r; })(P[p].h), sales: Math.round(P[p].sales), cat: P[p].cat, grp: P[p].grp, act: Object.keys(P[p].act), pcAll: Object.keys(P[p].pcd).length, ord: (function (o) { var r = {}; for (var dk in o) r[dk] = [Object.keys(o[dk].off).length, Object.keys(o[dk].on).length]; return r; })(P[p].ord), offMcpSales: Math.round(P[p].offMcpSales), daily: P[p].daily,
      kx: (function (K) { var r = { off: { all: [0, 0, 0], nmb: [0, 0, 0], meat: [0, 0, 0] }, on: { all: [0, 0, 0], nmb: [0, 0, 0], meat: [0, 0, 0], t7: [0, 0, 0], bev: [0, 0, 0] } };
        for (var k in K || {}) { var o = K[k], R = r[o.c], n = [0, 0, 0]; for (var i in o.it) { n[0]++; if (o.it[i] === 0) n[1]++; if (o.it[i] === 2) n[2]++; }
          ['all', 'nmb', 'meat'].forEach(function (g, j) { if (n[j]) { R[g][0]++; R[g][1] += n[j]; R[g][2] += o.s[j]; } });
          if (o.c === 'on') { if (n[0] && SET7[o.oc]) { R.t7[0]++; R.t7[1] += n[0]; R.t7[2] += o.s[0]; } var nb = Object.keys(o.bv).length; if (nb) { R.bev[0]++; R.bev[1] += nb; R.bev[2] += o.s[3]; } } }
        ['off', 'on'].forEach(function (c) { for (var g in r[c]) r[c][g][2] = Math.round(r[c][g][2]); }); return r; })(P[p].kx),
      gk: (function (o) { var r = {}; for (var k in o || {}) { var a = o[k].map(function (v) { return Math.round(v / 1000); }); if (a.some(function (v) { return v; })) r[k] = a; } return r; })(P[p].gk),
      hv: (function (o) { var r = {}; for (var k in o || {}) { var a = o[k].map(function (v) { return Math.round(v / 1000); }); if (a.some(function (v) { return v; })) r[k] = a; } return r; })(P[p].hv),
      stt: (function (o) { var r = {}; for (var k in o || {}) r[k] = Math.round(o[k]); return r; })(P[p].stt),
      kd: (function (K) { var r = {}; for (var k in K || {}) { var o = K[k], a = r[o.d] || (r[o.d] = [0, 0]); a[o.c === 'on' ? 1 : 0]++; } return r; })(P[p].kx),
      pl: (function (K) { var S = {}, B = {}, O = {}; for (var k in K || {}) { var o = K[k], ss = {}, bb = {}, oo = {}; for (var i in o.sb) { var pp = o.sb[i].split('\u0001'), su = pp[0], b = pp[0] + '\u0001' + pp[1]; ss[su] = (ss[su] || 0) + 1; bb[b] = (bb[b] || 0) + 1; oo[o.sb[i]] = (oo[o.sb[i]] || 0) + 1; }
          [[ss, S], [bb, B], [oo, O]].forEach(function (q) { for (var a in q[0]) { var x = q[1][a] || (q[1][a] = [0, 0]); x[0]++; x[1] += q[0][a]; } }); } return { s: S, b: B, o: O }; })(P[p].kx),
      pcbt: 0, pcon: 0, lppcPC: 0, lppcLines: 0, meatPC: 0, meatLines: 0, aso: {}, f1: {}, f2: {}, rd: {}, tea: {} };
    for (var k in od) {
      var o = od[k], R = res[o.p], all = 0, nonMB = 0, meat = 0;
      for (var it in o.items) { all++; var sb = o.items[it]; if (!EXCL_LPPC[sb]) nonMB++; if (sb === 'Processed Meats') meat++; }
      if (!all) continue;
      var fdd = k.split('|')[2], FD = R.fd || (R.fd = {}), fdv = FD[fdd] || (FD[fdd] = [0, 0, 0, 0]); if (o.f2) fdv[0]++; if (o.ch === 'ON') fdv[3] = (fdv[3] || 0) + 1; if (o.f1 && !(RU.f1Off && o.ch === 'ON')) fdv[4] = (fdv[4] || 0) + 1; var MDD = R.mdd || (R.mdd = {}); (MDD[fdd] || (MDD[fdd] = [])).push(o.tea ? [o.oc, 1] : o.oc); if (o.tea) { if (o.ch === 'ON') fdv[1]++; else fdv[2]++; }
      if (o.ch === 'OFF') R.pcbt++; else R.pcon++;
      if (nonMB >= RU.lppcMin) { R.lppcPC++; R.lppcLines += nonMB; }
      var PCD = R.pcd || (R.pcd = {}), pcv = PCD[fdd] || (PCD[fdd] = [0, 0, 0, 0]); if (o.ch === 'OFF') pcv[0]++; else pcv[1]++; if (nonMB >= RU.lppcMin) { pcv[2]++; pcv[3] += nonMB; }
      if (meat >= 1) { R.meatPC++; R.meatLines += meat; }
      R.aso[o.oc] = 1; if (o.rd) R.rd[o.oc] = 1; if (o.f1) R.f1[o.oc] = 1; if (o.f2) R.f2[o.oc] = 1; if (o.f1) { var F1D = R.f1d || (R.f1d = {}); if (!F1D[o.oc] || fdd < F1D[o.oc]) F1D[o.oc] = fdd; } if (o.f2) { var F2D = R.f2d || (R.f2d = {}); if (!F2D[o.oc] || fdd < F2D[o.oc]) F2D[o.oc] = fdd; } if (o.tea) R.tea[o.oc] = 1;
    }
    for (var fx in F2X) if (res[fx]) for (var fxo in F2X[fx]) res[fx].f2[fxo] = 1;
    for (var py in P) if (res[py]) { res[py].teaS = Math.round(P[py].teaS || 0); var y12 = P[py].b12 || { hc: 0, mo: {} }, mset = {}; for (var mk in y12.mo) if (y12.mo[mk] >= B12.meatMin) mset[mk.split('|')[1]] = 1; res[py].b12 = { hc: Math.round(y12.hc * 1000) / 1000, ma: Object.keys(mset), hs: Math.round(P[py].hpcS || 0), ms: Math.round(P[py].meatS || 0), gc: Math.round((y12.gc || 0) * 1000) / 1000, gs: Math.round(P[py].gvS || 0) }; }
    if (RU.f1 === 'tet2') for (var tk2 in tetB) { var tp2 = tk2.split('|'), RR = res[tp2[0]]; if (!RR) continue; var tb2 = tetB[tk2], nb2 = (tb2['Chanté'] ? 1 : 0) + (tb2['TEA365'] ? 1 : 0), TT = RR.tet || (RR.tet = {}); TT[tp2[1]] = Math.max(TT[tp2[1]] || 0, nb2); var TK = RR.tetk || (RR.tetk = {}); TK[tp2[1]] = (TK[tp2[1]] || 0) | (tb2['Chanté'] ? 1 : 0) | (tb2['TEA365'] ? 2 : 0); if (nb2 >= 2) RR.f1[tp2[1]] = 1; }
    for (var pc in P) if (res[pc] && P[pc].cap) { var cpr = {}; for (var co3 in P[pc].cap) { var oo = {}; for (var sk in P[pc].cap[co3]) oo[sk] = Math.round(P[pc].cap[co3][sk]); cpr[co3] = oo; } res[pc].cap = cpr; }
    for (var po in P) if (res[po] && P[po].odd) { var od = {}; for (var dk2 in P[po].odd) od[dk2] = Object.keys(P[po].odd[dk2]); res[po].od = od; }
    for (var pm in P) if (res[pm] && P[pm].dmi) { var dm = {}; for (var dk in P[pm].dmi) dm[dk] = Math.round(P[pm].dmi[dk] / 1000); res[pm].dmi = dm; }
    for (var ck2 in CBO) { var c2 = CBO[ck2], RC = res[c2.p]; if (!RC) continue; var cb = RC.cb || (RC.cb = {}), a2 = cb[c2.oc] || (cb[c2.oc] = [0, 0, 0, 0, 0, 0]); a2[0]++; a2[1] += c2.s; if (c2.to || c2.wk) { a2[2]++; a2[3] += c2.s; } a2[4] += c2.to; a2[5] += c2.wk; if (c2.to || c2.wk) { var CD = RC.cbd || (RC.cbd = {}), dd2 = CD[c2.d] || (CD[c2.d] = [0, 0, 0]); dd2[0] += c2.to; dd2[1] += c2.wk; dd2[2]++; } var V8 = c2.v || [], cm = (V8[0] >= 800000 && V8[1] >= 100000 ? 1 : 0) | (V8[2] >= 250000 && (V8[3] >= 80000 || V8[4] >= 80000) ? 2 : 0) | (V8[5] >= 500000 && V8[6] >= 200000 ? 4 : 0) | (V8[5] >= 400000 && V8[7] >= 32000 ? 32 : 0) | (c2.to ? 8 : 0) | (c2.wk ? 16 : 0); if (cm) { var CC = RC.cbc || (RC.cbc = {}), cc = CC[c2.d] || (CC[c2.d] = {}); cc[c2.oc] = (cc[c2.oc] || 0) | cm; } var FL = Math.floor, sO = Math.min(2, FL(V8[0] / 800000), FL(V8[1] / 100000)), sB = FL(V8[2] / 250000), sN = Math.min(3, Math.max(Math.min(sB, FL(V8[3] / 80000)), Math.min(sB, FL(V8[4] / 80000)))), sNN = Math.min(3, FL(V8[5] / 500000), FL(V8[6] / 200000)), sNT = Math.min(3, FL(V8[5] / 400000), FL(V8[7] / 32000)); /* Combo NH tối đa 3 suất/đơn (anh Khoa chốt lại 10/12) */ if (sO > 0 || sN > 0 || sNN > 0 || sNT > 0 || c2.to || c2.wk) { var C3 = RC.cb3 || (RC.cb3 = {}); (C3[c2.oc] || (C3[c2.oc] = [])).push([Math.max(0, sO), Math.max(0, sN), Math.max(0, sNN), Math.max(0, sNT), Math.round(c2.s / 1000), c2.to, c2.wk, c2.d]); } if (c2.to || c2.wk) { var CO = RC.cbo2 || (RC.cbo2 = {}), cq = CO[c2.d] || (CO[c2.d] = [[], []]); if (c2.to && cq[0].indexOf(c2.oc) < 0) cq[0].push(c2.oc); if (c2.wk && cq[1].indexOf(c2.oc) < 0) cq[1].push(c2.oc); } }
    for (var p3 in res) { var cb3 = res[p3].cb; for (var o3 in cb3 || {}) { cb3[o3][1] = Math.round(cb3[o3][1] / 1000); cb3[o3][3] = Math.round(cb3[o3][3] / 1000); } }
    for (var p2 in res) { var R2 = res[p2]; R2.aso = Object.keys(R2.aso); R2.f1 = Object.keys(R2.f1); R2.f2 = Object.keys(R2.f2); R2.rd = Object.keys(R2.rd); R2.tea = Object.keys(R2.tea);
      for (var dk in R2.daily) R2.daily[dk] = Math.round(R2.daily[dk]); for (var ck in R2.cat) R2.cat[ck] = Math.round(R2.cat[ck]); for (var gk in R2.grp) R2.grp[gk] = Math.round(R2.grp[gk]); }
    for (var pl1 in P) if (res[pl1] && P[pl1].olA) res[pl1].ol = P[pl1].olA;
    return { bd: BD, items: ITL, itemNames: ITN, im: IMT, pos: res, names: nameAt, from: minD ? ymd(minD) : '', to: maxD ? ymd(maxD) : '', cv: RU.cv };
  }

  function workdays(year, month, holidays) {
    var n = new Date(year, month, 0).getDate(), list = [];
    for (var d = 1; d <= n; d++) { var dt = new Date(year, month - 1, d), k = ymd(dt); if (dt.getDay() !== 0 && (holidays || []).indexOf(k) < 0) list.push(k); }
    return list;
  }

  function teaT(tp) { var t = 0, h = tp.h || {}; for (var k in h) { var q = k.split('\u0001'); if (isTea(q[2], q[0])) t += h[k]; } return t; }
  function hpcT(tp) { var t = 0, h = tp.h || {}; for (var k in h) { var q = k.split('\u0001'); if (q[0] === 'Home Care' && B12.hpcBrands.test(q[1])) t += h[k]; } return t; }
  function bonusOf(k, pct, val, P, o) {
    P = P || POLICY; var B = P.bonus;
    switch (k) {
      case 'turnover': if (P.cv === 103) { o = o || {}; return o.tO && o.a >= o.tO ? B.turnoverO : o.tHE && o.a >= o.tHE ? B.turnoverHE : (o.tE != null ? o.tE && o.a >= o.tE : pct >= 1) ? B.turnover : 0; } return pct >= 1 ? B.turnover : pct >= 0.95 ? B.turnover95 : 0;
      case 'pcbt': return pct >= 1 ? B.pcbt : 0;
      case 'lppc': return val >= P.lppc2 ? B.lppc2 : val >= P.lppc1 ? B.lppc1 : 0;
      case 'aso': return pct >= 1 ? B.aso : 0;
      case 'f1': return pct >= 1 ? B.f1 : pct >= 0.9 ? B.f1_90 : 0;
      case 'f2': return pct >= 1 ? B.f2 : pct >= 0.9 ? B.f2_90 : 0;
      case 'pcon': return pct >= 1 ? B.pcon : 0;
      case 'meat': return val >= P.meat ? B.meat : 0;
    }
    return 0;
  }

  /* Ghép MCP + Target + Doanh số thành mô hình hiển thị. Tên NV: file doanh số mới nhất > MCP > Target */
  function buildModel(state) {
    var mcp = state.mcp, tg = state.target, sl = state.sales;
    var to = sl.to || ymd(new Date()), y = +to.slice(0, 4), m = +to.slice(5, 7);
    var PL = policyFor(to.slice(0, 7)), wd = workdays(y, m, PL.holidays), elapsed = wd.filter(function (k) { return k <= to; }).length;
    var byPos = {};
    mcp.outlets.forEach(function (o) {
      var B = byPos[o[1]] || (byPos[o[1]] = { off: 0, on: 0, callsOff: 0, callsOn: 0 });
      if (o[4] === 'OFF') { B.off++; B.callsOff += o[5]; } else { B.on++; B.callsOn += o[5]; }
    });
    var RUm = rulesFor(to.slice(0, 7)), tgm = String(tg.month || ''), tgOk = true;
    if (tgm) { var mm = tgm.match(/(\d{1,2})\D+(\d{4})/) || tgm.match(/(\d{4})\D+(\d{1,2})/); if (mm) { var ty = mm[1].length === 4 ? +mm[1] : +mm[2], tmo = mm[1].length === 4 ? +mm[2] : +mm[1]; tgOk = ty === y && tmo === m; } }
    if (!tgOk) tg = { pos: {}, month: tg.month };
    var keys = {}; [mcp.pos, tg.pos].forEach(function (s) { for (var k in s) keys[k] = 1; });
    var reps = Object.keys(keys).sort().map(function (p) {
      var S = sl.pos[p] || { sales: 0, cat: {}, grp: {}, act: [], pcAll: 0, ord: {}, offMcpSales: 0, daily: {}, pcbt: 0, pcon: 0, lppcPC: 0, lppcLines: 0, meatPC: 0, meatLines: 0, aso: [], f1: [], f2: [] };
      var B = byPos[p] || { off: 0, on: 0, callsOff: 0, callsOn: 0 }; if (RUm.f1Off) { var ONS = onSetOf(mcp), _f1 = (S.f1 || []).filter(function (c) { return !ONS[c]; }), _f1d = {}; for (var c0 in (S.f1d || {})) if (!ONS[c0]) _f1d[c0] = S.f1d[c0]; S = Object.assign({}, S, { f1: _f1, f1d: _f1d }); }
      var nm = sl.names[p], mp = mcp.pos[p] || {}, tp = tg.pos[p] || {};
      var name = (nm && nm.name) || mp.name || tp.name || p;
      var prev = nm && mp.name && nm.name !== mp.name ? mp.name : '';
      var ss = (nm && nm.ss) || mp.ss || tp.ss || '';
      var lppc = S.lppcPC ? S.lppcLines / S.lppcPC : 0, meat = S.meatPC ? S.meatLines / S.meatPC : 0;
      var k = {
        turnover: RUm.noTea ? { a: S.sales - (S.teaS || 0), t: (tp.target || 0) - teaT(tp), tea: S.teaS || 0, teaT: teaT(tp) } : { a: S.sales, t: tp.target || 0 },
        pcbt: { a: S.pcbt, t: Math.round(B.callsOff * PL.pcBtRate) },
        lppc: { a: lppc, t: PL.lppc2, t1: PL.lppc1, lines: S.lppcLines, pc: S.lppcPC },
        aso: { a: S.aso.length, t: Math.ceil((B.off + B.on) * PL.asoRate) },
        f1: { a: S.f1.length, t: RUm.focus1Rate ? Math.ceil((RUm.f1Off ? B.off : B.off + B.on) * RUm.focus1Rate) : RUm.cv === 103 ? (state.f1t && state.f1t.pos && state.f1t.pos[p] ? Math.max(RUm.focus1Min || 0, state.f1t.pos[p]) : 0) : RUm.focus1, off: !!RUm.f1Off, min: RUm.focus1Min || 0 },
        f2: { a: S.f2.length, t: RUm.focus2 },
        pcon: { a: S.pcon, t: Math.round(B.callsOn * PL.pcOnRate) },
        meat: { a: meat, t: PL.meat, lines: S.meatLines, pc: S.meatPC }
      };
      var cat = {}, tc = tp.cat || {}, sc = S.cat || {};
      for (var c1 in tc) cat[c1] = { a: 0, t: tc[c1] };
      for (var c2 in sc) { if (!cat[c2]) cat[c2] = { a: 0, t: 0 }; cat[c2].a = sc[c2]; }
      var hier = {}, th = tp.h || {}, sh = S.h || {};
      for (var h1 in th) hier[h1] = [0, th[h1]];
      for (var h2 in sh) { if (!hier[h2]) hier[h2] = [0, 0]; hier[h2][0] = sh[h2]; }
      var BN = S.bn || { kkm: 0, meatA: 0, m1: 0, m2: 0, m3: 0, nmcc: 0, xot: 0 }, kt = (state.kkm && state.kkm.sm && mp.sm && state.kkm.sm[mp.sm]) || null;
      var isVacant = /vacant/i.test(name), kkT1 = kt && !isVacant ? kt.t1 : 0, kkT2 = kt && !isVacant ? kt.t2 : 0;
      var kkP = kkT1 ? BN.kkm / kkT1 : 0, kkB = !kkT1 ? 0 : (BN.kkm >= kkT2 ? BONUS.kkm.l2 : BN.kkm >= kkT1 ? BONUS.kkm.l1 : 0);
      var mT = Math.round(tp.meatT || 0), mP = mT ? BN.meatA / mT : 0, lvl = mP >= 1.05 ? 2 : mP >= 1 ? 1 : 0;
      function mb(g, a) { var c = BONUS[g], rate = lvl === 2 ? c.r2 : lvl === 1 ? c.r1 : 0; return Math.min(c.cap, Math.floor(a / BONUS.step) * rate); }
      var bonusProg = {
        kkm: { a: BN.kkm, t: kkT1, t2: kkT2, p: kkP, b: kkB, ok: !!kkT1 },
        nmcc: { a: BN.nmcc, t: BONUS.nmcc.minAso, b: BN.nmcc >= BONUS.nmcc.minAso ? BN.nmcc * BONUS.nmcc.per : 0 },
        xot: { a: BN.xot, t: BONUS.xot.minAso, b: BN.xot >= BONUS.xot.minAso ? BN.xot * BONUS.xot.per : 0 },
        meat: { a: BN.meatA, t: mT, p: mP, lvl: lvl },
        m1: { a: BN.m1, b: mb('m1', BN.m1) }, m2: { a: BN.m2, b: mb('m2', BN.m2) }, m3: { a: BN.m3, b: mb('m3', BN.m3) }
      };
      if (isVacant) { ['nmcc', 'xot', 'm1', 'm2', 'm3'].forEach(function (g) { bonusProg[g].b = 0; }); bonusProg.kkm.b = 0; bonusProg.inelig = 'Vị trí trống / NV nghỉ việc trong kỳ chương trình: không xét thưởng'; }
      bonusProg.total = kkB + bonusProg.nmcc.b + bonusProg.xot.b + bonusProg.m1.b + bonusProg.m2.b + bonusProg.m3.b;
      var total = 0;
      if (PL.cv === 103) { var tHp = ((state.targetHE || {}).pos || {})[p] || {}, tOp = ((state.targetO || {}).pos || {})[p] || {}, tEp = ((state.targetE || state.target || {}).pos || {})[p] || {}; k.turnover.tHE = (tHp.target || 0) - teaT(tHp); k.turnover.tO = (tOp.target || 0) - teaT(tOp); k.turnover.tE = (tEp.target || 0) - teaT(tEp); k.turnover.lv = 0; }
      for (var kk in k) { var o = k[kk]; o.p = o.t ? o.a / o.t : 0; o.b = bonusOf(kk, o.p, o.a, PL, o); total += o.b; }
      if (PL.cv === 103) { var T0 = k.turnover; T0.lv = T0.tO && T0.a >= T0.tO ? 3 : T0.tHE && T0.a >= T0.tHE ? 2 : T0.tE && T0.a >= T0.tE ? 1 : 0; }
      return { ob: S.ob || null, os: S.os || null, prog: bonusProg, sm: mp.sm || '', hAso: S.ha || {}, hier: hier, cat: cat, grp: S.grp || {}, act: S.act || [], pcAll: S.pcAll || 0, ord: S.ord || {}, pos: p, short: p.replace(/^.*\./, ''), name: name, prev: prev, ss: ss, k: k, bonus: total,
        outlets: { off: B.off, on: B.on, callsOff: B.callsOff, callsOn: B.callsOn }, daily: S.daily, offMcpSales: S.offMcpSales,
        nwo: S.nw || {}, covered: { aso: S.aso, f1: S.f1, f2: S.f2, rd: S.rd || [], tea: S.tea || S.f1 || [] }, kx: S.kx || null, pl: S.pl || null, kd: S.kd || {}, stt: S.stt || null, hv: S.hv || {}, cb: S.cb || {}, gk: S.gk || {}, bnr: S.bn || {}, cbd: S.cbd || {}, fd: S.fd || {}, mdd: S.mdd || {}, cbo2: S.cbo2 || {}, cbc: S.cbc || {}, cb3: S.cb3 || null, pcd: S.pcd || {}, f1d: S.f1d || {}, f2d: S.f2d || {}, dmi: S.dmi || {}, od: S.od || {}, cap: S.cap || {}, ol: S.ol || [], tet: S.tet, tetk: S.tetk || {} || {} };
    });
    if (RUm.cv === 103) { var qA = 0, qT = 0; reps.forEach(function (r) { qA += r.k.turnover.a; qT += r.k.turnover.tE != null ? r.k.turnover.tE : r.k.turnover.t; }); var qN = qT ? qA / qT : 0, Q0 = (state.target0 && state.target0.pos) || tg.pos;
      reps.forEach(function (r) { var t0p = Q0[r.pos] || {}, t0 = (t0p.target || 0) - teaT(t0p), a = r.k.turnover.a, p0 = t0 ? a / t0 : 0, vac = /vacant/i.test(r.name), ov = !vac && qN >= PL.ovr.npp && p0 > PL.ovr.min ? Math.min(PL.ovr.cap, Math.round(PL.ovr.rate * (a - t0))) : 0; r.ovr = { npp: qN, t0: t0, a: a, p0: p0, b: ov }; }); }
    else if (RUm.cv >= 37) { var tA = 0, tT = 0; reps.forEach(function (r) { tA += r.k.turnover.a; tT += r.k.turnover.t; }); var nppP = tT ? tA / tT : 0, T0 = (state.target0 && state.target0.pos) || tg.pos, TN = tg.pos || T0; /* HMP + Meat: chỉ tiêu mới nhất (anh Khoa 15/12); vượt CT tổng + Gia vị: CT 01/12 */
      var hA = 0, hT = 0; reps.forEach(function (r) { hA += ((sl.pos[r.pos] || {}).b12 || {}).hs || 0; hT += hpcT(TN[r.pos] || {}); }); var nppH = hT ? hA / hT : 0;
      reps.forEach(function (r) { var t0p = T0[r.pos] || {}, tNp = TN[r.pos] || {}, t0 = (t0p.target || 0) - teaT(t0p), a = r.k.turnover.a, p0 = t0 ? a / t0 : 0, vac = /vacant/i.test(r.name);
        var ov = !vac && nppP >= 1 && p0 > 1.03 ? Math.min(2000000, Math.round(0.02 * (a - t0))) : 0;
        var Y = (sl.pos[r.pos] || {}).b12 || { hc: 0, ma: [], hs: 0 }, hT0 = hpcT(tNp), hS = Y.hs || 0, hP = hT0 ? hS / hT0 : 0, hcN = Math.floor(Y.hc + 1e-9), hl = hP >= 1.10 ? 3 : hP >= 1.05 ? 2 : hP >= 1 ? 1 : 0, hb = !vac && nppH >= B12.nppMin && hl ? Math.min(B12.hpcCap, hcN * B12.hpcR[hl - 1]) : 0;
        var mT = (tNp.cat || {})['Processed Meats'] || 0, mS = Y.ms || 0, mP = mT ? mS / mT : 0, mN = Y.ma.length, ml = mN >= 80 ? 3 : mN >= 60 ? 2 : mN >= 40 ? 1 : 0, mb = !vac && mP >= 0.9 && ml ? Math.min(B12.meatCap, mN * B12.meatR[ml - 1][1]) : 0;
        var gT = 0, gh = t0p.h || {}; for (var gk in gh) { var gq = gk.split('\u0001'); if (gq[0] === 'Seasoning' && B12.gvObj.test(gq[2] || '')) gT += gh[gk]; } var gS = Y.gs || 0, gP = gT ? gS / gT : 0, gN = Math.floor((Y.gc || 0) + 1e-9), gb = !vac && gP >= 1 ? Math.min(B12.gvCap, gN * B12.gvR) : 0;
        r.p12 = { npp: nppP, t0: t0, p0: p0, ovr: ov, hpc: { cases: Y.hc, n: hcN, lvl: hl, b: hb, a: hS, t: hT0, p: hP, npp: nppH }, meat: { n: mN, lvl: ml, b: mb, list: Y.ma, a: mS, t: mT, p: mP }, gv: { cases: Y.gc || 0, n: gN, b: gb, a: gS, t: gT, p: gP }, total: ov + hb + mb + gb }; }); }
    return { bd: sl.bd || null, reps: reps, to: to, from: sl.from, month: m, year: y, workdays: wd, elapsed: elapsed, total: wd.length, policy: PL, rules: RUm, targetOk: tgOk, targetMonth: tg.month || '' };
  }

  function fullMcp(m) { if (!m || !m.nw || !m.nw.length) return m; var o = {}; for (var k in m) o[k] = m[k]; o.outlets = m.outlets.concat(m.nw); o.nw = []; o.full = true; return o; }
  return { B12: B12, isTea: isTea, parseRt: parseRt, fullMcp: fullMcp, rulesFor: rulesFor, TET: TET, HVG: HVG, hvgFor: hvgFor, parseTocs: parseTocs, parseHV: parseHV, parseCTKH: parseCTKH, parseHVB: parseHVB, parseCombo: parseCombo, parsePG: parsePG, parseCap: parseCap, parseTbdk: parseTbdk, parseTbbh: parseTbbh, parseTbpbi: parseTbpbi, parseVsch: parseVsch, parseVhis: parseVhis, CAPMAP: CAPMAP, GKS: GKS, salesMonth: salesMonth, parseHistory: parseHistory, BONUS: BONUS, parseKKM: parseKKM, detectType: detectType, parseMeatAD: parseMeatAD, parseTBTL: parseTBTL, parseLich: parseLich, parseMCP: parseMCP, parseTarget: parseTarget, computeSales: computeSales, buildModel: buildModel, POLICY: POLICY, POLICY03: POLICY03, policyFor: policyFor, ymd: ymd };
})();
if (typeof module !== 'undefined') module.exports = KPI;

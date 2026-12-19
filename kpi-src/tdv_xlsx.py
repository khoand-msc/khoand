import json
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter as L
from openpyxl.comments import Comment

d = json.load(open('/tmp/tdv.json', encoding='utf8'))
R = d['reps']
TEAM = {'Nguyễn Đức Khoa': 'Team Khoa', 'Phạm Văn Cương': 'Team Cương'}
TEAMS = ['Team Khoa', 'Team Cương']
for r in R:
    r['team'] = TEAM[r['ss']]
    r['lab'] = r['short'] + ' · ' + r['name']
R.sort(key=lambda r: (TEAMS.index(r['team']), r['short']))
CATS = [('Seasoning', 'Gia vị'), ('Convenience Foods', 'Mì ăn liền'), ('Coffee', 'Cà phê'),
        ('Home Care', 'Hóa mỹ phẩm'), ('Processed Meats', 'Thịt chế biến (Meat)'),
        ('Refreshment Drinks', 'Nước giải khát'), ('Nutrition', 'Ngũ cốc & Sữa'), ('Beer', 'Bia')]
# kiểm tra không bỏ sót ngành có số
for r in R:
    for k in set(r['c11']) | set(r['c12']):
        if k not in dict(CATS):
            assert not (r['c11'].get(k, {}).get('t') or r['c11'].get(k, {}).get('a') or r['c12'].get(k, {}).get('t') or r['c12'].get(k, {}).get('a')), k

F = 'Arial'
fN = Font(name=F, size=10)
fB = Font(name=F, size=10, bold=True)
fIn = Font(name=F, size=10, color='0000FF')
fH = Font(name=F, size=10, bold=True, color='FFFFFF')
fT = Font(name=F, size=14, bold=True, color='13234D')
thin = Side(style='thin', color='BFC7D5')
BD = Border(left=thin, right=thin, top=thin, bottom=thin)
fill = lambda c: PatternFill('solid', start_color=c)
C_T11, C_T12, C_2M, C_FC, C_100, C_105 = '64748B', '1E6FE6', '7C3AED', '0F766E', 'C2410C', 'A21CAF'
TEAMFILL, NPPFILL, YEL = fill('DCE6F8'), fill('FDE68A'), fill('FFFF00')
NUM, PCT = '#,##0;(#,##0);"-"', '0.0%;-0.0%;"-"'
CEN = Alignment(horizontal='center', vertical='center', wrap_text=True)

wb = Workbook()

# ---------- Sheet Thông số ----------
ps = wb.active
ps.title = 'Thông số'
ps['A1'] = 'THÔNG SỐ DỰ BÁO THÁNG 12/2026 – NPP Phước Tài (KF0990)'; ps['A1'].font = fT
rows = [
    ('Dữ liệu doanh số đến ngày', '18/12/2026', 'File DMS data_26 (sáng 19/12) – nguồn như dashboard KPI Mix Lẻ Phước Tài'),
    ('Ngày bán đã qua (01–18/12)', d['el'], 'Ngày làm việc T12, trừ Chủ nhật (lịch làm việc của dashboard)'),
    ('Tổng ngày bán tháng 12', len(d['wd']), '01–31/12, trừ Chủ nhật'),
    ('Ngày bán còn lại đến 28/12', sum(1 for x in d['wd'] if '2026-12-19' <= x <= '2026-12-28'), '19, 21–26, 28/12 → mốc hoàn thành trước 29/12'),
    ('Mốc quay game (tổng 2 tháng)', 1.05, 'CV 30: (DS T11 + DS T12) / (CT T11 + CT T12) ≥ 105%'),
    ('Mốc hoàn thành tháng 12', 1.0, '100% chỉ tiêu T12'),
]
for i, (a, b, c) in enumerate(rows, start=3):
    ps.cell(i, 1, a).font = fB
    x = ps.cell(i, 2, b); x.font = fIn; x.fill = YEL; x.border = BD
    if isinstance(b, float): x.number_format = '0%'
    ps.cell(i, 3, c).font = fN
ps['A10'] = 'Ô nền vàng chữ xanh là số nhập tay, anh sửa được (vd đổi số ngày còn lại) – các sheet khác tự tính lại.'; ps['A10'].font = Font(name=F, size=10, italic=True)
ps['A12'] = 'Nguồn số:'; ps['A12'].font = fB
for i, t in enumerate([
    'Chỉ tiêu T11 = chỉ tiêu tháng 11 sau cùng; Thực hiện T11 = DS chốt tháng 11 (RAW_DATA_6) – giống tab Tổng động viên.',
    'Chỉ tiêu T12 = file chỉ tiêu mới nhất (Target_5, 10/12) – giống tab Tổng động viên.',
    'Thực hiện = doanh số TRƯỚC chiết khấu, tất cả sản phẩm Masan, trừ đơn hủy.',
    'Dự báo cuối tháng = TH đến 18/12 ÷ ngày bán đã qua × tổng ngày bán (giữ tốc độ bán hiện tại).'], start=13):
    ps.cell(i, 1, '• ' + t).font = fN
ps.column_dimensions['A'].width = 34; ps.column_dimensions['B'].width = 14; ps.column_dimensions['C'].width = 70
P_EL, P_WD, P_REM, P_G, P_100 = ("'Thông số'!$B$4", "'Thông số'!$B$5", "'Thông số'!$B$6", "'Thông số'!$B$7", "'Thông số'!$B$8")

# ---------- Sheet Dữ liệu (đầu vào theo ĐDKD × ngành) ----------
ds = wb.create_sheet('Dữ liệu')
hd = ['Team', 'Mã', 'ĐDKD', 'Ngành hàng', 'CT T11', 'TH T11', 'CT T12', 'TH T12 (đến 18/12)']
for j, h in enumerate(hd, 1):
    c = ds.cell(1, j, h); c.font = fH; c.fill = fill('13234D'); c.alignment = CEN; c.border = BD
rr = 2
for r in R:
    for k, vn in CATS:
        v11 = r['c11'].get(k, {'a': 0, 't': 0}); v12 = r['c12'].get(k, {'a': 0, 't': 0})
        vals = [r['team'], r['short'], r['lab'], vn, round(v11['t']), round(v11['a']), round(v12['t']), round(v12['a'])]
        for j, v in enumerate(vals, 1):
            c = ds.cell(rr, j, v); c.border = BD
            c.font = fIn if j >= 5 else fN
            if j >= 5: c.number_format = NUM
        rr += 1
DLAST = rr - 1
for j, w in enumerate([12, 6, 30, 22, 16, 16, 16, 18], 1): ds.column_dimensions[L(j)].width = w
ds.freeze_panes = 'E2'
ds.auto_filter.ref = f'A1:H{DLAST}'
DR = lambda col: f"'Dữ liệu'!${col}$2:${col}${DLAST}"


def head(ws, r0, first, groups):
    """groups: list of (title, color, [subheaders])"""
    ws.cell(r0, 1, first)
    ws.merge_cells(start_row=r0, start_column=1, end_row=r0 + 1, end_column=1)
    c = ws.cell(r0, 1); c.font = fH; c.fill = fill('13234D'); c.alignment = CEN; c.border = BD
    ws.cell(r0 + 1, 1).border = BD
    col = 2
    for t, colr, subs in groups:
        ws.cell(r0, col, t)
        if len(subs) > 1: ws.merge_cells(start_row=r0, start_column=col, end_row=r0, end_column=col + len(subs) - 1)
        for j, s in enumerate(subs):
            a = ws.cell(r0, col + j); a.fill = fill(colr); a.font = fH; a.alignment = CEN; a.border = BD
            b = ws.cell(r0 + 1, col + j, s); b.fill = fill(colr); b.font = fH; b.alignment = CEN; b.border = BD
        col += len(subs)
    ws.row_dimensions[r0 + 1].height = 42


GROUPS = [('Tháng 11', C_T11, ['Chỉ tiêu T11', 'Thực hiện T11', '% TH T11']),
          ('Tháng 12 (đến 18/12)', C_T12, ['Chỉ tiêu T12', 'Thực hiện T12', '% TH T12']),
          ('Tổng 2 tháng T11 + T12', C_2M, ['Chỉ tiêu 2 tháng', 'Thực hiện 2 tháng', '% TH 2 tháng']),
          ('Dự báo cuối tháng 12 (giữ tốc độ)', C_FC, ['DS dự báo T12', '% dự báo T12', '% dự báo 2 tháng']),
          ('Hoàn thành 100% T12 trước 29/12', C_100, ['DS còn thiếu để đạt 100%', 'Cần bán / ngày (đến 28/12)']),
          ('Quay game 105% (2 tháng)', C_105, ['DS T12 còn thiếu để đạt 105%', 'Cần bán / ngày (đến 28/12)', 'DS T12 cần đạt cả tháng'])]
NC = 1 + sum(len(g[2]) for g in GROUPS)  # 18 columns


def calc_cells(ws, r, src):
    """src: dict col-> formula for B,C (T11), E,F (T12). Fill the rest with formulas."""
    f = {'B': src['B'], 'C': src['C'], 'E': src['E'], 'F': src['F'],
         'D': f'=IF(B{r}=0,0,C{r}/B{r})',
         'G': f'=IF(E{r}=0,0,F{r}/E{r})',
         'H': f'=B{r}+E{r}', 'I': f'=C{r}+F{r}', 'J': f'=IF(H{r}=0,0,I{r}/H{r})',
         'K': f'=IF({P_EL}=0,0,F{r}/{P_EL}*{P_WD})', 'L': f'=IF(E{r}=0,0,K{r}/E{r})',
         'M': f'=IF(H{r}=0,0,(C{r}+K{r})/H{r})',
         'N': f'=MAX(0,E{r}*{P_100}-F{r})', 'O': f'=IF({P_REM}=0,0,N{r}/{P_REM})',
         'P': f'=MAX(0,H{r}*{P_G}-I{r})', 'Q': f'=IF({P_REM}=0,0,P{r}/{P_REM})',
         'R': f'=MAX(0,H{r}*{P_G}-C{r})'}
    for col, v in f.items():
        c = ws[f'{col}{r}']; c.value = v; c.border = BD; c.font = fN
        c.number_format = PCT if col in 'DGJLM' else NUM


def style_row(ws, r, kind):
    fl = {'npp': NPPFILL, 'team': TEAMFILL}.get(kind)
    for j in range(1, NC + 1):
        c = ws.cell(r, j); c.border = BD
        if fl: c.fill = fl; c.font = fB


def finish(ws, top, last, title, sub):
    ws['A1'] = title; ws['A1'].font = fT
    ws['A2'] = sub; ws['A2'].font = Font(name=F, size=10, italic=True, color='475569')
    ws.column_dimensions['A'].width = 30
    for j in range(2, NC + 1): ws.column_dimensions[L(j)].width = 15
    ws.freeze_panes = ws.cell(top + 2, 2)
    # tô %: đỏ <95%, cam 95-<100, xanh >=100
    from openpyxl.formatting.rule import CellIsRule
    for col in 'DGJLM':
        rng = f'{col}{top + 2}:{col}{last}'
        ws.conditional_formatting.add(rng, CellIsRule(operator='lessThan', formula=['0.95'], font=Font(name=F, color='DC2626', bold=True)))
        ws.conditional_formatting.add(rng, CellIsRule(operator='between', formula=['0.95', '0.99999'], font=Font(name=F, color='D97706', bold=True)))
        ws.conditional_formatting.add(rng, CellIsRule(operator='greaterThanOrEqual', formula=['1'], font=Font(name=F, color='16A34A', bold=True)))
    ws.sheet_view.zoomScale = 90
    ws.page_setup.orientation = 'landscape'; ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0; ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.print_title_rows = f'{top}:{top + 1}'


# ---------- Sheet 1: Tổng động viên theo ĐDKD ----------
s1 = wb.create_sheet('TĐV theo ĐDKD', 0)
TOP = 4
head(s1, TOP, 'Team / ĐDKD', GROUPS)
r = TOP + 2
npp_row = r; r += 1
team_rows = {}
for t in TEAMS:
    tr = r; team_rows[t] = tr; r += 1
    first = r
    for rep in [x for x in R if x['team'] == t]:
        s1.cell(r, 1, '   ' + rep['lab']).font = fN
        key = f'"{rep["lab"]}"'
        calc_cells(s1, r, {
            'B': f'=SUMIFS({DR("E")},{DR("C")},{key})', 'C': f'=SUMIFS({DR("F")},{DR("C")},{key})',
            'E': f'=SUMIFS({DR("G")},{DR("C")},{key})', 'F': f'=SUMIFS({DR("H")},{DR("C")},{key})'})
        style_row(s1, r, 'rep'); r += 1
    last = r - 1
    s1.cell(tr, 1, t)
    calc_cells(s1, tr, {c: f'=SUM({c}{first}:{c}{last})' for c in 'BCEF'})
    style_row(s1, tr, 'team')
s1.cell(npp_row, 1, 'TỔNG NPP PHƯỚC TÀI')
calc_cells(s1, npp_row, {c: '=' + '+'.join(f'{c}{team_rows[t]}' for t in TEAMS) for c in 'BCEF'})
style_row(s1, npp_row, 'npp')
S1LAST = r - 1
finish(s1, TOP, S1LAST, 'BÁO CÁO DỰ BÁO HOÀN THÀNH THÁNG 12/2026 – TỔNG ĐỘNG VIÊN (CV 30)',
       'NPP Phước Tài · DS trước CK (đồng) · Thực hiện T12 đến 18/12/2026 · còn 8 ngày bán đến 28/12 (xem sheet Thông số)')
s1.cell(S1LAST + 2, 1, 'Cách đọc:').font = fB
for i, t in enumerate([
    'Mức thưởng mỗi tháng: M1 ≥95% = 2.000.000đ; M2 ≥100% = 4.000.000đ. Tổng 2 tháng ≥105% → 1 lượt quay game (2–15 triệu).',
    '"DS còn thiếu để đạt 100%" = Chỉ tiêu T12 − Thực hiện T12. "Cần bán / ngày" = phần thiếu chia đều cho số ngày bán còn lại đến 28/12.',
    '"DS T12 còn thiếu để đạt 105%" = 105% × (CT T11 + CT T12) − (TH T11 + TH T12). "DS T12 cần đạt cả tháng" = 105% × CT 2 tháng − TH T11.',
    'Dòng Team / NPP là cộng gộp cả team (ĐDKD vượt bù cho ĐDKD thiếu), giống thẻ tóm tắt trên dashboard.',
    '% tô màu: đỏ <95% · cam 95–<100% · xanh ≥100%.'], start=S1LAST + 3):
    s1.cell(i, 1, '• ' + t).font = fN

# ---------- Sheet 2: Theo ngành hàng (NPP + từng team) ----------
s2 = wb.create_sheet('Theo ngành hàng', 1)
r = 4
blocks = [('TỔNG NPP PHƯỚC TÀI', None)] + [(t.upper(), t) for t in TEAMS]
for bt, team in blocks:
    head(s2, r, bt + ' – Ngành hàng', GROUPS)
    r += 2
    tot = r; r += 1
    first = r
    for k, vn in CATS:
        s2.cell(r, 1, '   ' + vn).font = fN
        crit = f'{DR("D")},"{vn}"' + (f',{DR("A")},"{team}"' if team else '')
        calc_cells(s2, r, {'B': f'=SUMIFS({DR("E")},{crit})', 'C': f'=SUMIFS({DR("F")},{crit})',
                           'E': f'=SUMIFS({DR("G")},{crit})', 'F': f'=SUMIFS({DR("H")},{crit})'})
        style_row(s2, r, 'rep'); r += 1
    s2.cell(tot, 1, 'Tổng các ngành')
    calc_cells(s2, tot, {c: f'=SUM({c}{first}:{c}{r - 1})' for c in 'BCEF'})
    style_row(s2, tot, 'npp' if not team else 'team')
    r += 2
S2LAST = r - 3
finish(s2, 4, S2LAST, 'CHỈ TIÊU – THỰC HIỆN THEO NGÀNH HÀNG ĐẾN 18/12 · DỰ BÁO 100% VÀ 105% QUAY GAME',
       'DS trước CK (đồng) · mỗi khối: NPP, Team Khoa, Team Cương · ngành vượt không bù cho ngành thiếu trong cột "còn thiếu"')
s2.freeze_panes = 'B4'
s2.cell(S2LAST + 2, 1, 'Ghi chú: "còn thiếu" của từng ngành là phần chưa đạt của riêng ngành đó; dòng "Tổng các ngành" là số chung (ngành vượt bù ngành thiếu), khớp với sheet TĐV theo ĐDKD.').font = fN

# ---------- Sheet 3: Ngành hàng theo ĐDKD ----------
s3 = wb.create_sheet('Ngành hàng theo ĐDKD', 2)
head(s3, 4, 'Team / ĐDKD / Ngành', GROUPS)
r = 6
for t in TEAMS:
    s3.cell(r, 1, t); style_row(s3, r, 'team')
    for j in range(1, NC + 1): s3.cell(r, j).fill = TEAMFILL; s3.cell(r, j).font = fB
    r += 1
    for rep in [x for x in R if x['team'] == t]:
        rh = r; r += 1; first = r
        for k, vn in CATS:
            s3.cell(r, 1, '      ' + vn).font = fN
            crit = f'{DR("C")},"{rep["lab"]}",{DR("D")},"{vn}"'
            calc_cells(s3, r, {'B': f'=SUMIFS({DR("E")},{crit})', 'C': f'=SUMIFS({DR("F")},{crit})',
                               'E': f'=SUMIFS({DR("G")},{crit})', 'F': f'=SUMIFS({DR("H")},{crit})'})
            style_row(s3, r, 'rep'); r += 1
        s3.cell(rh, 1, '   ' + rep['lab'])
        calc_cells(s3, rh, {c: f'=SUM({c}{first}:{c}{r - 1})' for c in 'BCEF'})
        for j in range(1, NC + 1): s3.cell(rh, j).fill = fill('EEF2FF'); s3.cell(rh, j).font = fB
s3_last = r - 1
finish(s3, 4, s3_last, 'NGÀNH HÀNG THEO TỪNG ĐDKD – THỰC HIỆN ĐẾN 18/12 VÀ PHẦN CÒN THIẾU',
       'Dùng để giao việc: mỗi ĐDKD còn thiếu ngành nào để đạt 100% T12 và 105% quay game')

wb.active = 0
out = '/home/claude/out/Du bao hoan thanh T12 - Tong dong vien - Phuoc Tai.xlsx'
import os; os.makedirs('/home/claude/out', exist_ok=True)
wb.save(out)
print(out)

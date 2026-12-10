# KPI Mix Lẻ Phước Tài — Hướng dẫn tiếp tục ở phiên mới

## Dựng lại môi trường (làm đầu tiên)
```bash
cd /home/claude && git clone https://github.com/khoand-msc/khoand && mkdir -p kpi
cp khoand/kpi-src/* kpi/ 2>/dev/null; cp khoand/index.html kpi/kpi-dashboard.html
cd kpi && npm install && npm i -g playwright 2>/dev/null; mkdir -p /tmp && cp ../khoand/kpi-src/tests/*.js /tmp/
```
- Các script dùng đường dẫn cứng `/home/claude/kpi`.
- Build: `python3 inject.py` (nhúng engine.js + ui.js + state_live.json vào kpi-dashboard.html).
- Trang debug: `python3 -c "h=open('/home/claude/kpi/kpi-dashboard.html',encoding='utf8').read();open('/tmp/dbg.html','w',encoding='utf8').write(h.replace('/*RP-END*/','/*RP-END*/window.__dbg=function(f){return eval(f)};',1))"`
- Test toàn bộ tab: `NODE_PATH=$(npm root -g) node /tmp/alltabs.js` → `errs []` là đạt (lỗi TUNNEL font bỏ qua).

## Xuất bản
- Artifact slug `67fc4684-700c-48ad-9ef6-2a698721bf6c`, read = public, title "KPI Mix Lẻ Phước Tài".
- `publish_files` với files `[{as:"index.html", path:"/home/claude/kpi/kpi-dashboard.html"}]`, base_version = version hiện tại (lấy bằng get_artifact).
- Sau khi anh Khoa bấm Cho phép: copy `kpi-dashboard.html` → `khoand/index.html`, đồng thời cập nhật `kpi-src/` (ui.js, engine.js, state_live.json…), rồi commit + push.

## Quy trình làm việc anh Khoa muốn
1. Làm việc anh yêu cầu.
2. Gửi giải thích chi tiết (SendUserMessage).
3. Gọi `publish_files` ngay. Thẻ cho phép chính là bước duyệt, không hỏi thêm.
4. Push lên GitHub.

Quy tắc:
- Số liệu phải chính xác, kiểm bằng pandas.
- Chưa rõ thì hỏi anh, không đoán.
- Combo chỉ xét KH trong danh sách anh gửi.
- Luôn ghi tên ĐDKD kèm mã, ví dụ "13 · Nghĩa".
- Dùng chữ "Meat".
- Giao diện phải xem tốt trên mobile.
- Danh sách nhóm theo Team → ĐDKD → KH.
- Mỗi file mới phải đối chiếu với file trước: tổng theo ngày, đơn thêm/bớt/đổi.

## Đội ngũ
- **Team Khoa:** 01 Thái, 02 Ngân, 03 Lời, 08 Hằng, 11 Việt, 12 Tâm, 13 Nghĩa, 16 Sơn, 21 Chung, 22 Thảo, 26 Hà
- **Team Cương:** 04 Ân, 05 Minh, 06 Sơn, 07 Cảnh, 09 Ly, 10 Chính, 15 Vi, 17 Quỳnh, 23 Hùng, 24 Thịnh, 25 Lượng

## Script cập nhật dữ liệu
- `node upd2.js <file> "<nhãn>"`: doanh số từ DMS data_N.xlsx hoặc RAW. Tự parse lũy kế Xốt/Omachi và Lịch Tết.
- `node tocspb.js <PB_Khoa> <PB_Cương> "<nhãn>"`: tab CT Tết (TOCS và Tiêu điểm MBS).
  - **Chỉ tính MBS T12.** Không giữ lại các đợt T11 (anh yêu cầu 10/12).
- `node tbone.js`: parse file trưng bày (tbdk/tbbh) ra /tmp/tb0712.json, rồi merge vào state.
- `node tgt.js <file>`: parse file chỉ tiêu ra /tmp/tgt_new.json.
  - `ROOT.target0` = 01/12, `targetM` = 07/12, `target` = 10/12.
  - target0 vẫn dùng cho HMP, Gia vị đầu thùng, Meat CT, Tổng động viên, Q4 và so sánh T12 với T11.
- Dòng free TOCS 03OT00547 trong file data ghi 1 chai mỗi dòng.

## Trạng thái đến 10/12/2026
- Doanh số đến 09/12 (data_10).
- Chỉ tiêu Target_5 (10/12).
- Trưng bày: DK_16 + DK_2_2, BH_8 + BH_2_1.
- CT Tết: PayBack_7 + PayBack_2, chỉ MBS T12. Chờ trả 36 KH, 12.493.000đ.

## Việc còn chờ anh quyết
- HMP, Gia vị, Meat CT, Tổng động viên, Q4 có chuyển sang chỉ tiêu mới (10/12) không.
- Có bỏ Đại sứ Tết khỏi bảng TB Extra không.
- Số suất tối đa cho combo NH.
- Có cố định thanh tìm kiếm khi cuộn không.
- Các việc cũ: mốc tích lũy Meat, mốc Omachi 2 bộ, cơ sở tính HMP.

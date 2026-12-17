# Japanese Lab — JLPT N3 · N2 · N1

Phòng luyện tiếng Nhật cá nhân: Grammar Lab, bảng so sánh ngữ pháp gần nghĩa,
Vocabulary Lab, Kanji Lab, Reading Lab kiểu đề JLPT, Listening Lab, sắp xếp câu
(文の組み立て), chính tả (書き取り), Review Center (spaced repetition), Error Bank,
Focus Mode, điểm XP với bậc rank và bảng xếp hạng, nhiều tài khoản trên cùng một máy.

Trang tĩnh thuần HTML/CSS/JS — không cần build, không cần server.

## Nội dung hiện có

| Phần | N3 | N2 | N1 | Tổng |
|---|---|---|---|---|
| Mẫu ngữ pháp (12 trường thông tin mỗi mẫu) | 31 | 32 | 27 | **90** |
| Bảng so sánh mẫu gần nghĩa | 5 | 3 | 2 | 10 |
| Từ vựng (12 chủ đề) | 80 | 70 | 50 | 200 |
| Kanji (kèm chữ dễ nhầm) | 12 | 34 | 31 | 77 |
| Bài đọc (28 + 18 câu hỏi) | 5 | 6 | 5 | 16 |
| Bài nghe | 4 | 4 | 4 | 12 |
| Câu sắp xếp 文の組み立て | 8 | 8 | 8 | 24 |
| Câu chính tả 書き取り | 10 | 10 | 10 | 30 |

Tổng cộng khoảng **4.600 câu hỏi khác nhau** có thể sinh ra từ các kho này
(trắc nghiệm ngữ pháp, 6 chế độ từ vựng, 4 chế độ kanji, đọc, nghe, xếp câu, chính tả).

## Cách đưa lên web miễn phí

### Cách 1 — GitHub Pages
1. Push repo này lên GitHub (nhánh `main`).
2. Settings → Pages → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)`.
3. Sau 1–2 phút trang chạy ở `https://<tai-khoan>.github.io/japanese-lab/`.
   Tệp `.nojekyll` đã có sẵn nên GitHub Pages không xử lý lại thư mục.

### Cách 2 — Netlify (Git continuous deployment)
1. app.netlify.com → Add new project → Import from Git → chọn repo này.
2. Build command: để trống. Publish directory: `.` (đã khai trong `netlify.toml`).
3. Mỗi lần push lên `main`, Netlify tự deploy lại.

### Cách 3 — Netlify Drop (nhanh nhất)
Kéo cả thư mục này vào https://app.netlify.com/drop.

## Cấu trúc

```
index.html          giao diện và điểm vào
styles.css          giao diện sáng/tối, typography tiếng Nhật
app.js              engine: SRS, sinh câu hỏi, chấm bài, XP/rank, nhiều tài khoản
online.js           bảng xếp hạng toàn cầu (tùy chọn, qua Firebase)
firebase-config.js  cấu hình Firebase (đặt null để tắt phần online)
firestore.rules     rules cho Firestore (dùng chung cho players và players_jp)
vendor/firebase.js  SDK Firebase đóng gói sẵn, không phụ thuộc CDN
data/grammar-n3.js  25 mẫu N3  |  data/grammar-n2.js  26 mẫu N2
data/grammar-n1.js  21 mẫu N1  |  data/grammar-extra.js  18 mẫu bổ sung
data/compare.js     10 bảng so sánh ngữ pháp gần nghĩa
data/vocab.js       95 từ  |  data/vocab2.js  105 từ
data/kanji.js       46 chữ |  data/kanji2.js  31 chữ
data/reading-n3.js  data/reading-n2.js  data/reading-n1.js  data/reading-extra.js
data/listening.js   data/listening2.js
data/order.js       24 câu sắp xếp
data/dictation.js   30 câu chính tả
netlify.toml        cấu hình cho Netlify (không bắt buộc)
```

Dữ liệu để trong tệp `.js` (gán vào `window.…`) thay vì `.json` để trang chạy được
cả khi mở trực tiếp bằng `file://`, không cần fetch.

## Lưu ý khi dùng

- **Âm thanh** (Listening Lab và Chính tả) dùng bộ đọc tiếng Nhật của trình duyệt
  (Web Speech API). Máy nào chưa có gói giọng `ja-JP` thì trang nói rõ và vẫn luyện
  được bằng nút “Hiện câu”. Trên iOS/Android cần tải gói giọng tiếng Nhật trong
  phần cài đặt hệ thống.
- **Tiến độ** lưu trong localStorage của từng trình duyệt, tách theo từng tài khoản.
  Mỗi tên miền có vùng lưu riêng, nên khi đổi tên miền hãy dùng
  Cài đặt → Xuất tiến độ (JSON) để mang dữ liệu sang.
- **Nội dung** là bài luyện tập nguyên bản, soạn theo đặc trưng và độ khó của đề
  JLPT; **không phải đề thi JLPT chính thức** và không sao chép giáo trình có bản
  quyền. Điểm hiển thị là điểm luyện tập, không phải điểm quy đổi chính thức.

## Riêng tư & kết nối mạng

Mặc định app chạy **hoàn toàn trong máy**: không gọi API, không analytics, không telemetry.
Mở trang chỉ tải các tệp tĩnh của chính nó. Toàn bộ phần Firebase nằm sau công tắc
**Cài đặt → Kết nối mạng**, mặc định tắt; khi tắt thì SDK Firebase còn không được nạp.

Khi bạn tự bật, trang liên lạc với đúng ba địa chỉ của Google:
`identitytoolkit.googleapis.com` (đăng nhập), `securetoken.googleapis.com` (làm mới phiên)
và `firestore.googleapis.com` (lưu tiến độ). Nội dung gửi đi chỉ gồm dữ liệu học: XP, lịch ôn,
sổ lỗi, lịch sử buổi học. Nếu dùng máy cơ quan, hãy hỏi IT trước khi bật.

Phần nghe và chính tả dùng Web Speech API của trình duyệt; giọng hệ thống (Microsoft/Apple)
đọc ngoại tuyến, nhưng vài giọng của Google/Edge phát qua mạng — không muốn thì chọn giọng
hệ thống hoặc bỏ qua hai phần đó.

## Đồng bộ nhiều thiết bị & đua rank (tùy chọn, qua Firebase)

Mặc định mọi thứ chỉ nằm trong trình duyệt. Đăng nhập Firebase một lần sẽ mở hai thứ:

- **Đồng bộ tiến độ giữa máy tính và điện thoại** — Tài khoản → Đồng bộ giữa các thiết bị.
  Mỗi lần đồng bộ, app tải bản trên đám mây về, **hợp nhất** với bản trong máy rồi đẩy kết quả lên:
  XP tính theo từng ngày lấy mức cao nhất, thẻ SRS giữ bản đã ôn nhiều lần hơn, sổ lỗi và lịch sử
  buổi học gộp lại và bỏ trùng. Không bên nào bị ghi đè, nên học ở máy nào cũng không mất.
  Chạy tự động sau mỗi buổi học và khi rời trang; tắt được bằng nút "Tự động".
- **Bảng xếp hạng toàn cầu** — Xếp hạng → 🌐 Toàn cầu (collection `players_jp`, tách riêng với English Lab).

### Cài đặt Firebase

1. Dán cấu hình vào `firebase-config.js` (dùng chung project với English Lab thì giữ nguyên tệp này).
2. Firebase Console → Firestore → tab **Rules** → dán toàn bộ `firestore.rules` trong repo
   (gồm `players`, `players_jp` và `backups_jp`) → **Publish**.
3. **Authentication → Settings → Authorized domains** → thêm tên miền của trang
   (ví dụ `<tai-khoan>.github.io` và tên miền Netlify).
4. Mở trang → **Xếp hạng → 🌐 Toàn cầu** → tạo tài khoản bằng email → quay lại **Tài khoản** để đồng bộ.

Các giá trị trong `firebaseConfig` không phải bí mật; Firebase thiết kế để lộ công khai trong mã nguồn
trang. Phần bảo vệ nằm ở Firestore Rules và danh sách Authorized domains. Bản sao lưu trong
`backups_jp` chỉ chủ tài khoản đọc được, khác với bảng xếp hạng ai cũng xem được.

## Không mất dữ liệu đã học

- Tiến độ lưu theo **từng hồ sơ** (`jlab.v1::<tên>`) trong localStorage của **từng tên miền**.
  Bản chạy trên GitHub Pages và bản xem thử ở nơi khác là hai kho riêng biệt.
- Ba lớp an toàn: đồng bộ Firebase (ở trên) · **Cài đặt → Xuất tiến độ (JSON)** để sao lưu thủ công ·
  **Lịch sử → Xuất CSV** để giữ nhật ký học.
- Đổi máy mà đặt tên hồ sơ khác: vào Tài khoản → mục "Hồ sơ khác trên đám mây" → *Hợp nhất về đây*.
  Trước khi hợp nhất, app tự giữ một bản dự phòng của hồ sơ hiện tại trong máy.

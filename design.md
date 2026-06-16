# Thiết Kế Hệ Thống - Heimdall-like Dashboard (Link Organizer)

Tài liệu này mô tả thiết kế giao diện, cấu trúc dữ liệu và kiến trúc thư mục cho ứng dụng trang chủ cá nhân (Dashboard/Homepage) gom các link dịch vụ tương tự như Heimdall.

## 1. Tổng Quan Ứng Dụng
Ứng dụng là một Single Page Application (SPA) chạy trực tiếp trên trình duyệt (Client-side), kết nối với máy chủ Backend bằng Python để lưu trữ dữ liệu tập trung dưới dạng file JSON (`data.json`) trên server. Điều này giúp đồng bộ hóa cấu hình trên tất cả các thiết bị khách truy cập trong cùng mạng LAN, đồng thời vẫn giữ được tốc độ tải nhanh, bảo mật và khả năng sao lưu (Export/Import JSON) dễ dàng. Có cơ chế fallback tự động lưu LocalStorage nếu mất kết nối server.

## 2. Giao Diện Người Dùng (UI/UX)
Thiết kế theo phong cách **Glassmorphism** cao cấp, hiện đại, mang lại cảm giác sang trọng và mượt mà:
* **Background**: Sử dụng hình nền chất lượng cao (hỗ trợ nhập URL tùy chọn hoặc các hình nền gradient động mượt mà). Có lớp phủ mờ (backdrop filter) nhẹ để tăng độ tương phản của chữ.
* **Header Widget**:
  * **Đồng hồ kỹ thuật số** cỡ lớn, hiển thị giờ phút giây.
  * **Ngày tháng** theo định dạng Tiếng Việt.
  * **Lời chào động** thay đổi theo buổi trong ngày (Chào buổi sáng, Chào buổi chiều, Chào buổi tối).
* **Smart Search Bar**:
  * Đặt ở trung tâm trang web, bo tròn, có icon tìm kiếm.
  * Khi gõ: Tự động lọc các thẻ link trên màn hình (Real-time filtering).
  * Nếu không có kết quả trùng khớp hoặc người dùng nhấn Enter, hỗ trợ chuyển hướng tìm kiếm ra Google, DuckDuckGo hoặc Bing (cấu hình được trong Cài đặt).
* **Category Tabs (Thanh phân loại)**:
  * Hiển thị danh mục liên kết (ví dụ: Work, Entertainment, System, Tools).
  * Chuyển đổi tab mượt mà với hiệu ứng trượt hoặc fade.
* **Link Grid & Cards**:
  * Layout Grid tự động co giãn theo màn hình (Responsive).
  * Mỗi thẻ liên kết (Link Card) bao gồm:
    * Icon ứng dụng (favicon tự động, ảnh upload hoặc font icon).
    * Tên ứng dụng.
    * Mô tả ngắn gọn.
    * Đèn trạng thái (Status Ping Indicator - kiểm tra xem dịch vụ có đang chạy hay không nếu bật tính năng này).
  * Hiệu ứng hover: Phóng to nhẹ (scale-102), đổi màu viền, tăng độ bóng đổ (box-shadow).
* **Settings & Management Panel (Bảng điều khiển)**:
  * Nút "Cài đặt" (Bánh răng) ẩn gọn ở góc dưới. Khi nhấn sẽ mở Modal cấu hình.
  * Quản lý Danh mục (Categories): Thêm, Sửa, Xóa.
  * Quản lý Liên kết (Links): Thêm mới, chọn danh mục, điền tên, URL, mô tả, URL icon, và bật/tắt tự động ping kiểm tra trạng thái.
  * Cài đặt giao diện: Chọn hình nền, chọn Search Engine mặc định.
  * Sao lưu: Export cấu hình ra file `.json` hoặc Import file `.json` có sẵn.

---

## 3. Cấu Trúc Dữ Liệu (Server-side & Fallback LocalStorage Schema)

Dữ liệu được lưu trữ tập trung tại file `data.json` ở thư mục gốc của server với cấu trúc gộp chung, và được lưu dự phòng (fallback) tại LocalStorage dưới 3 khóa chính:

### 3.1. `dashboard_settings`
```json
{
  "theme": "dark",
  "wallpaper": "https://images.unsplash.com/photo-1519681393784-d120267933ba",
  "searchEngine": "google", 
  "title": "My Workspace Dashboard",
  "pingInterval": 60000 
}
```
*Các Search Engine hỗ trợ: `google` (Google), `duckduckgo` (DuckDuckGo), `bing` (Bing).*

### 3.2. `dashboard_categories`
Mảng chứa danh sách các danh mục:
```json
[
  { "id": "cat-work", "name": "Công Việc", "icon": "briefcase" },
  { "id": "cat-tools", "name": "Công Cụ", "icon": "tool" },
  { "id": "cat-media", "name": "Giải Trí", "icon": "video" }
]
```

### 3.3. `dashboard_links`
Mảng chứa danh sách các liên kết:
```json
[
  {
    "id": "link-1",
    "name": "Gmail",
    "url": "https://mail.google.com",
    "description": "Hộp thư công việc",
    "icon": "https://ssl.gstatic.com/ui/v1/icons/mail/rfr/gmail.ico",
    "categoryId": "cat-work",
    "pingEnabled": false
  },
  {
    "id": "link-2",
    "name": "Proxmox",
    "url": "https://192.168.1.100:8006",
    "description": "Quản lý máy chủ ảo",
    "icon": "",
    "categoryId": "cat-tools",
    "pingEnabled": true
  }
]
```

---

## 4. Kiến Trúc Thư Mục & Module Hóa

Để tránh code quá nhiều trong một file và tuân thủ quy tắc module hóa, ứng dụng sẽ có cấu trúc như sau:

```
Landpage/
├── index.html              # Trang chính (cấu trúc HTML, load CSS & JS ES Module)
├── server.py               # Máy chủ Web và API phục vụ dữ liệu cấu hình tập trung
├── data.json               # File lưu trữ dữ liệu cấu hình (settings, categories, links)
├── design.md               # Tài liệu thiết kế hệ thống
├── requirements.txt        # Tài liệu ghi nhận các gói phát triển (nếu cần serve)
├── css/
│   ├── main.css            # Biến CSS, Reset, Typography, Layout chung
│   ├── glassmorphism.css   # Các class định nghĩa hiệu ứng mờ, bo góc, gradient
│   ├── components.css      # CSS cho Cards, Search Bar, Widgets, Tabs
│   └── modal.css           # CSS riêng cho Modal quản lý & Form
└── js/
    ├── app.js              # Điểm khởi chạy chính (Bootstrap app, event listeners chính)
    ├── config.js           # Dữ liệu mẫu (mặc định ban đầu khi LocalStorage trống)
    ├── storage.js          # Module xử lý đọc/ghi dữ liệu (kết nối API Server/LocalStorage fallback)
    ├── ui.js               # Module quản lý render HTML (Grid Cards, Tabs, Lời chào)
    ├── modal.js            # Module điều khiển đóng/mở và xử lý Form của Modal
    └── widget.js           # Module xử lý Đồng hồ, Lịch và Ping Status
```

---

## 5. Quy Tắc Thống Nhất Giao Diện (UI Consistency)

Theo yêu cầu cụ thể của hệ thống:
* **Kích thước nút bấm**: Tất cả các nút bấm trong Modal (Lưu, Hủy, Thêm) có chung độ cao `40px`, padding ngang `16px`, bo góc `8px`. Các nút biểu tượng (icon button) có kích thước vuông `40px x 40px`.
* **Text boxes / Inputs**: Có độ cao đồng bộ `40px`, font-size `14px`, border-radius `8px`, border `1px solid rgba(255, 255, 255, 0.15)`, background `rgba(255, 255, 255, 0.05)`.
* **Thẻ liên kết (Cards)**: Kích thước cố định hoặc tự động co giãn đồng bộ. Chiều cao tối đa `110px` cho mỗi Card để đảm bảo tính ngay ngắn. Grid layout sử dụng `grid-template-columns: repeat(auto-fill, minmax(280px, 1fr))` để các thẻ ngang hàng luôn có kích thước bằng nhau.
* **Màu sắc chủ đạo (Harmonious Palette)**:
  * Nền tối (Dark backdrop): `rgba(15, 23, 42, 0.65)` (Slate 900 với opacity) kết hợp hiệu ứng blur `20px`.
  * Viền Glass: `rgba(255, 255, 255, 0.1)`.
  * Text chính: `rgba(255, 255, 255, 0.95)`.
  * Text phụ: `rgba(255, 255, 255, 0.6)`.
  * Màu nhấn (Accent color): Indigo Gradient (`#6366f1` đến `#8b5cf6`).

---

## 6. Vận Hành & Triển Khai Với PM2
Ứng dụng được cấu hình chạy ngầm và tự động chạy lại khi khởi động hệ thống thông qua trình quản lý tiến trình **PM2** bằng máy chủ Web & API được viết bằng Python (`server.py`):

* **Tên ứng dụng trong PM2**: `bdpoc-dashboard`
* **Lệnh khởi chạy**:
  ```bash
  pm2 start python3 --name "bdpoc-dashboard" -- server.py
  ```
* **Sao lưu danh sách tiến trình** (để tự khởi động cùng OS):
  ```bash
  pm2 save
  ```
* **Các lệnh quản lý thông dụng**:
  * Kiểm tra trạng thái: `pm2 status`
  * Xem logs hoạt động: `pm2 logs bdpoc-dashboard`
  * Dừng ứng dụng: `pm2 stop bdpoc-dashboard`
  * Khởi động lại: `pm2 restart bdpoc-dashboard`


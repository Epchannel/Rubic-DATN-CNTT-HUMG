# 📋 Phiếu Chấm Đồ Án Tốt Nghiệp Ngành CNTT - ĐH Mỏ - Địa Chất (HUMG)

Chào mừng bạn đến với dự án **Hệ Thống Quản Lý & Phiếu Chấm Đồ Án Tốt Nghiệp (ĐATN)** dựa trên Rubric đánh giá tiêu chí của **Khoa Công Nghệ Thông Tin - Trường Đại Học Mỏ - Địa Chất (HUMG)**.

Dự án cung cấp hai công cụ bổ trợ mạnh mẽ, giúp các thầy cô trong Hội đồng chấm ĐATN tiết kiệm thời gian, tối ưu hóa công tác chấm điểm và xuất báo cáo một cách chuyên nghiệp.

---

## 🌟 Các Tính Năng Nổi Bật

### 1. 🌐 Web App Chấm Điểm Rubric Thông Minh (`index.html`)
Ứng dụng web được phát triển với giao diện kính mờ (Glassmorphism) hiện đại, hỗ trợ đầy đủ các tính năng chấm điểm tương tác:
*   **Nhập Liệu Đa Dòng Siêu Tốc (Multi-student Import):** Hỗ trợ copy-paste trực tiếp danh sách sinh viên từ file Excel (Tab-separated) hoặc nhập nhiều khối văn bản thông tin cách nhau bằng dòng trống.
*   **Quản Lý Danh Sách Sinh Viên Trực Quan:** Sidebar quản lý danh sách sinh viên năng động. Hỗ trợ hiển thị điểm tổng và Badge phân loại học lực (`Xuất sắc`, `Khá - Giỏi`, `Đạt`, `Chưa chấm`) cập nhật theo thời gian thực (Real-time).
*   **Chấp Nhận Chấm Điểm Độc Lập:** Hệ thống tự động lưu vết điểm số của từng sinh viên trong danh sách. Việc chuyển đổi qua lại giữa các sinh viên sẽ tải lại chính xác điểm tiêu chí mà không làm mất dữ liệu.
*   **Tính Điểm Tự Động & Trực Quan:** Tự động tính toán điểm quy đổi dựa trên trọng số chuẩn của khoa, hiển thị thanh tiến trình điểm số sinh động.
*   **Xuất Báo Cáo Excel Đa-Sheet Hàng Loạt:** Nút **Xuất Tất Cả Excel** cho phép tạo ra duy nhất một file `.xlsx` chứa nhiều Sheet tương ứng với từng sinh viên đã chấm (giữ nguyên định dạng phiếu chấm, công thức tính và căn chỉnh cột đẹp mắt). Hỗ trợ tải xuống phiếu chấm của từng sinh viên riêng lẻ.
*   **Dark/Light Mode:** Hỗ trợ chuyển đổi giao diện sáng/tối bảo vệ mắt.

### 2. 🖥️ Desktop Tool Điền Phiếu Chấm Tự Động (`fill_rubric_gui.py`)
Công cụ máy tính viết bằng Python (Tkinter) dùng để nhân bản và tự động điền danh sách sinh viên vào các tệp Excel mẫu có sẵn:
*   **Nhập danh sách:** Hỗ trợ dán dữ liệu sinh viên dạng Tab-separated: `MSSV [tab] Họ tên [tab] Tên đề tài [tab] Hội đồng`.
*   **Tự động nhân bản Sheet:** Nhân bản biểu mẫu gốc của khoa thành từng sheet riêng cho từng sinh viên, điền sẵn thông tin cá nhân.
*   **Công thức tự động:** Tạo các công thức tính điểm và liên kết chuẩn xác.
*   **Tệp thực thi độc lập (`dist/fill_rubric_gui.exe`):** Đã được đóng gói sẵn thành file `.exe` duy nhất bằng PyInstaller, có đính kèm bản quyền chính thức **EpMMO**.

---

## 🛠️ Công Nghệ Sử Dụng

### Web Application:
*   **HTML5 & CSS3 Vanilla:** Xây dựng cấu trúc ngữ nghĩa chuẩn SEO và thiết kế giao diện Glassmorphism cao cấp, phản hồi linh hoạt (Responsive).
*   **Vanilla JS (ES6+):** Xử lý logic nghiệp vụ chấm điểm, phân tích chuỗi (Regex Parser), lưu trữ tạm thời và đồng bộ hóa giao diện.
*   **SheetJS (xlsx.full.min.js):** Đọc ghi và khởi tạo cấu trúc Excel đa-sheet trực tiếp ở Client-side.

### Desktop App:
*   **Python 3.12**
*   **Tkinter:** Thư viện thiết kế giao diện người dùng đi kèm Python.
*   **OpenPyXL:** Thư viện tương tác và chỉnh sửa tệp Excel chuyên sâu.
*   **PyInstaller:** Đóng gói ứng dụng Python thành tệp thực thi `.exe` trên Windows.

---

## 🚀 Hướng Dẫn Cài Đặt & Sử Dụng

### 1. Sử dụng ứng dụng Web
Không cần cài đặt bất kỳ môi trường phức tạp nào:
1. Tải toàn bộ mã nguồn về máy tính.
2. Nhấp đúp chuột vào tệp `index.html` để mở trực tiếp trên trình duyệt (Chrome, Edge, Firefox,...) hoặc chạy thông qua extension **Live Server** trên VS Code.

### 2. Sử dụng công cụ Desktop (Python GUI)

#### Cách 1: Chạy trực tiếp từ tệp `.exe` đóng gói sẵn (Khuyên Dùng)
1. Truy cập vào thư mục `dist/`.
2. Mở tệp `fill_rubric_gui.exe` để sử dụng ngay lập tức mà không cần cài đặt Python.

#### Cách 2: Chạy bằng mã nguồn Python
1. Đảm bảo máy tính đã cài đặt Python 3.
2. Cài đặt các thư viện phụ thuộc:
   ```bash
   pip install openpyxl pyinstaller
   ```
3. Chạy ứng dụng:
   ```bash
   python fill_rubric_gui.py
   ```

---

## 📂 Cấu Trúc Thư Mục Dự Án

```text
Rubic_DATN/
│
├── css/
│   └── style.css            # Hệ thống thiết kế Tokens & Styles giao diện web
│
├── js/
│   ├── app.js               # Logic cốt lõi điều khiển giao diện & dữ liệu web
│   ├── excel-export.js      # Logic xuất file Excel đa-sheet & đơn-sheet
│   ├── parser.js            # Bộ lọc Regex phân tích nhiều dòng/khối sinh viên
│   └── rubric-data.js       # Dữ liệu tiêu chí & cấu hình hệ số khoa CNTT
│
├── libs/
│   └── xlsx.full.min.js     # Thư viện SheetJS phục vụ xuất Excel
│
├── dist/
│   └── fill_rubric_gui.exe  # Công cụ Desktop .exe độc lập (Copyright: EpMMO)
│
├── fill_rubric_gui.py       # Mã nguồn Python GUI gốc
├── version.txt              # Siêu dữ liệu bản quyền (Metadata) dùng khi build .exe
├── .gitignore               # Tệp cấu hình bỏ qua các file build tạm của Python/Git
├── index.html               # Trang chủ chính của ứng dụng Web
└── README.md                # Tài liệu hướng dẫn sử dụng dự án
```

---

## 🤝 Đóng Góp & Bản Quyền

*   Bản quyền dự án thuộc về **EpMMO**.
*   Công cụ được phát triển nhằm mục đích phi thương mại, hỗ trợ công tác chấm điểm tại Khoa CNTT - Trường Đại Học Mỏ - Địa Chất (HUMG). Mọi hành vi sao chép vui lòng ghi rõ nguồn gốc.

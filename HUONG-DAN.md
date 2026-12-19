# Hướng dẫn dùng bộ công cụ DS-160

## 1. Khách khai thông tin

Form `khach-khai-ds160.html` dùng được trên cả điện thoại và máy tính, giao diện kiểu iOS, tự chuyển sang nền tối nếu máy đang để chế độ tối.

**Trên điện thoại (khuyên dùng):**
1. Đặt file `khach-khai-ds160.html` lên một trang web có HTTPS (ví dụ Netlify Drop hoặc GitHub Pages, đều miễn phí) rồi gửi link cho khách. Không gửi file HTML qua Zalo vì iPhone không chạy được file đính kèm kiểu này.
2. Khách mở link bằng Safari hoặc Chrome. Nếu khách mở ngay trong Zalo/Facebook, form sẽ nhắc chuyển sang trình duyệt, vì trình duyệt trong ứng dụng thường không gửi được file.
3. Khai từng phần. Form tự lưu trên máy của khách, tắt máy giữa chừng vẫn còn.
4. Ở phần cuối, khách bấm **Gửi file** rồi chọn Zalo, Messenger hoặc Email để gửi thẳng file `DS160_HO_TEN.xlsx` cho bạn. Nút **Lưu về máy** để giữ một bản trên điện thoại.

**Trên máy tính:** gửi file HTML hoặc link, khách mở bằng Chrome, Edge hoặc Safari, khai xong bấm **Tải file thông tin** và gửi lại file Excel.

Form không gửi dữ liệu đi đâu cả: mọi thứ nằm trong trình duyệt của khách cho tới khi khách tự gửi file.

## 2. Cài tiện ích cho nhân viên (một lần)

1. Đặt thư mục `tien-ich` ở chỗ cố định trên máy.
2. Mở `chrome://extensions` (hoặc `edge://extensions`), bật **Developer mode / Chế độ dành cho nhà phát triển**.
3. Bấm **Load unpacked / Tải tiện ích đã giải nén** và chọn thư mục `tien-ich`.
4. Ghim tiện ích **Điền DS-160**, bấm biểu tượng để mở bảng bên phải.

## 3. Điền một hồ sơ

1. Bấm **Nhập file**: nhận file khách gửi từ form, hoặc file Excel mẫu cũ.
2. Tab **Kiểm tra**: xử lý các dòng thiếu, sai, hoặc cần xác nhận. Câu trả lời dài bằng tiếng Việt cần nhập bản tiếng Anh.
3. Vào https://ceac.state.gov/genniv, chọn nơi nộp, nhập CAPTCHA, ghi lại Application ID và câu hỏi bảo mật.
4. Ở từng trang, bấm **Điền trang này cho ...**, đối chiếu lại, rồi tự bấm **Next**.
5. Tự tải ảnh, xem lại toàn bộ và để khách tự ký, nộp.

## Công cụ cố ý không làm

- Không vượt CAPTCHA, không tự bấm Next, không ký hoặc nộp đơn.
- Không chọn sẵn "Không" cho câu hỏi an ninh nào khách chưa trả lời.
- Chỉ hỗ trợ visa B1/B2. Loại visa khác (F, J, H...) phải điền thêm các trang riêng bằng tay.

## Dữ liệu cá nhân

Hồ sơ lưu không mã hóa trong trình duyệt trên máy này. Đặt mật khẩu máy, và bấm **Xóa hồ sơ** khi làm xong.

## Khi CEAC thay đổi trang

Nếu bảng báo "Không tìm thấy ô trên trang", sửa mã ô trong `tien-ich/lib/ceac.js`. Sau khi sửa `tien-ich/lib` hoặc `nguon/form.html`, chạy `nguon/dong-goi.ps1` để tạo lại form của khách. Giao diện điện thoại/iOS nằm trong `nguon/form.html`.

Mã ô lấy từ bản chụp các trang DS-160 đăng công khai trên GitHub. Ba ô chưa đối chiếu được: "other relatives in the United States", ô giải thích nghề nghiệp khác, và danh sách số điện thoại bổ sung.

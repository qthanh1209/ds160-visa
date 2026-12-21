# Hướng dẫn dùng bộ công cụ DS-160

## 1. Khách khai thông tin

Form `khach-khai-ds160.html` dùng được trên cả điện thoại và máy tính, giao diện kiểu iOS, tự chuyển sang nền tối nếu máy đang để chế độ tối.

**Trên điện thoại (khuyên dùng):**
1. Gửi khách link **https://qthanh1209.github.io/ds160-visa/** (GitHub Pages, tự cập nhật mỗi khi đẩy mã mới lên nhánh `main`). Không gửi file HTML qua Zalo vì iPhone không chạy được file đính kèm kiểu này.
   - Khách xin **visa Úc** (du lịch, subclass 600): gửi link **https://qthanh1209.github.io/ds160-visa/khach-khai-uc.html**, hoặc khách bấm tab **Visa Úc** trên thanh trên cùng. Mỗi nước lưu riêng, file Excel xuất ra có tên `VisaUc_...`. Form Úc đọc được căn cước và hộ chiếu; chưa đọc vé/booking. Không có tiện ích tự điền cho ImmiAccount, nhân viên nhập tay theo file Excel.
   - Khách xin **visa Anh** (du lịch, Standard Visitor): gửi link **https://qthanh1209.github.io/ds160-visa/khach-khai-anh.html**, hoặc chọn tab **Anh**. File Excel có tên `VisaAnh_...`. Đọc được căn cước (kể cả ngày cấp) và hộ chiếu. Nhân viên nhập tay lên đơn online của gov.uk.
   - Khách xin **visa Schengen** (Pháp, Đức, Ý... ngắn hạn): link **https://qthanh1209.github.io/ds160-visa/khach-khai-schengen.html**, tab **Schengen**. File `VisaSchengen_...`. Câu hỏi theo mẫu đơn Schengen chung (mục 1–32). Form tự cảnh báo khi ở quá 90 ngày hoặc hộ chiếu không đủ 3 tháng sau ngày rời.
   - Khách xin **visa Trung Quốc**: link **https://qthanh1209.github.io/ds160-visa/khach-khai-trung-quoc.html**, tab **Trung Quốc**. File `VisaTrungQuoc_...`. Câu hỏi theo đơn online COVA. Nhân viên nhập tay lên COVA.
   - Khách xin **visa Hàn Quốc** (ngắn hạn C-3): link **https://qthanh1209.github.io/ds160-visa/khach-khai-han-quoc.html**, tab **Hàn Quốc**. File `VisaHanQuoc_...`. Câu hỏi theo mẫu đơn xin visa số 17.
   - Khách xin **visa Canada** (du lịch, thăm thân): link **https://qthanh1209.github.io/ds160-visa/khach-khai-canada.html**, tab **Canada**. File `VisaCanada_...`. Câu hỏi theo đơn IMM 5257 và bảng gia đình IMM 5645.
   - Khách xin **visa New Zealand** (Visitor Visa): link **https://qthanh1209.github.io/ds160-visa/khach-khai-new-zealand.html**, tab **New Zealand**. File `VisaNewZealand_...`.
2. Khách mở link bằng Safari hoặc Chrome. Nếu khách mở ngay trong Zalo/Facebook, form sẽ nhắc chuyển sang trình duyệt, vì trình duyệt trong ứng dụng thường không gửi được file.
3. Khai từng phần. Form tự lưu trên máy của khách, tắt máy giữa chừng vẫn còn.
   - **Điền nhanh từ giấy tờ:** ở đầu các phần thông tin cá nhân, quốc tịch, địa chỉ và hộ chiếu có nút chụp/chọn ảnh. Ảnh **căn cước** điền số CCCD, họ tên, ngày sinh, giới tính, địa chỉ thường trú: có mã QR thì đọc mã QR; không có QR (hoặc QR mờ) thì đọc chữ in trên mặt trước, hoặc dòng mã ở mặt sau thẻ. Chữ đọc từ ảnh có ghi chú "có thể đọc sai", khách cần so lại. Ảnh **trang có ảnh của hộ chiếu** (2 dòng mã `<<<` ở cuối trang) điền họ tên, số hộ chiếu, ngày sinh, ngày hết hạn, quốc tịch. Khách xem lại và bỏ chọn mục không muốn điền trước khi bấm Điền. Ngày cấp, nơi cấp hộ chiếu và nơi sinh không có trong mã, khách tự điền.
   - **Vé máy bay và booking khách sạn (tùy chọn):** ở đầu phần Chuyến đi và Người liên hệ ở Mỹ, khách tải file PDF hoặc ảnh chụp màn hình (chọn được nhiều file một lúc). Form tìm chặng bay đến Mỹ và rời Mỹ để điền ngày, thành phố, số hiệu chuyến bay. Từ booking, form điền địa chỉ nơi ở, và dùng khách sạn làm người liên hệ ở Mỹ. Nếu không có vé, ngày đến/đi lấy theo ngày nhận/trả phòng. Vé và booking có rất nhiều kiểu trình bày nên hãy luôn xem lại kết quả.
   - **Visa Mỹ cũ (tùy chọn):** ở đầu phần Lịch sử đi Mỹ, khách chụp trang visa Mỹ gần nhất trong hộ chiếu. Form điền "đã từng có visa", ngày cấp và số visa màu đỏ, và gợi ý câu "cùng loại visa" và "cùng nước" (mặc định không tích). Hãy so lại với visa thật.
   - Ảnh chỉ được đọc trong trình duyệt của khách, không tải lên đâu. Lần đầu đọc hộ chiếu hoặc ảnh vé, điện thoại tải bộ đọc chữ khoảng 8–10 MB (thư mục `vendor`), các lần sau dùng lại. Đọc hộ chiếu, PDF và ảnh vé chỉ chạy khi mở bằng link web.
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

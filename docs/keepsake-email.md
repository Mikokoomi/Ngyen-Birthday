# Ảnh kỷ niệm và điều ước qua email

Bấm giữ ảnh chỉ giữ JPEG trong bộ nhớ của trang, chưa gửi đi. Khi bấm **Gửi** trong giấy điều ước, trang gửi ảnh đã giữ và nội dung tới `/api/keepsake`. Người xem thấy địa chỉ nhận trước khi gửi. Server gửi một email tới địa chỉ cố định `haminhtuan10805@gmail.com`, đính kèm `ky-niem-cuoi.jpg`. Không gửi ảnh bị hủy, ảnh các ký ức cũ hay bản ghi microphone.

Chỉ bắt đầu animation máy bay sau khi Resend chấp nhận email. Lỗi mạng/cấu hình giữ nguyên form để thử lại, không giả báo thành công. Resend chấp nhận không đồng nghĩa email đã vào inbox; kiểm tra trạng thái delivery trong Resend. Khóa idempotency theo ảnh và nội dung tránh gửi trùng khi thử lại trong cửa sổ của nhà cung cấp.

## Cấu hình server

Copy `.env.example` thành `.env.local`, điền `RESEND_API_KEY`, `MAIL_FROM` (địa chỉ gửi được Resend cho phép), `APP_ORIGIN` (origin thật, không có dấu `/` cuối). Khóa chỉ nằm phía server, tuyệt đối không dùng tiền tố `VITE_`. Khởi động lại Vite sau khi cập nhật. Không commit file chứa khóa.

Local: Vite cung cấp API bằng middleware. Production: `api/keepsake.js` là Node serverless route dùng được khi deploy trên Vercel cùng frontend. Host chỉ phục vụ file tĩnh/GitHub Pages và `vite preview` không chạy API này; cần Node API tương ứng hoặc chuyển deployment. Trước khi công khai, bật rate limiting của nền tảng cho POST `/api/keepsake` để tránh lạm dụng quota; kiểm tra origin không phải cơ chế xác thực bot.

Gửi tối đa 220 ký tự và JPEG 1.5 MB base64. Server khóa địa chỉ nhận, không nhận người nhận từ client. Không lưu ảnh/điều ước vào log hay ổ đĩa. Ảnh và nội dung được xử lý bởi Resend để chuyển tới Gmail.

Tài liệu: https://resend.com/docs/api-reference/emails/send-email

## Kiểm tra

`node --test tests/keepsake.test.js` dùng provider giả, không gửi email thật. Sau khi có khóa, thử chụp ảnh không nhạy cảm → giữ ảnh → ghi điều ước → Gửi, rồi kiểm tra email và file JPEG tại inbox đích.

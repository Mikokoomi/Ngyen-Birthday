# Kiểm thử chuyển cảnh

Chỉ dành cho dev. Thêm `motion=full` để xem bản chuyển động đầy đủ khi hệ điều hành đang bật giảm chuyển động.

- `/tests/preview.html?scene=memory&memory=4&hold=1&motion=full`: album hai ảnh, thử cả hai mũi tên.
- `/tests/preview.html?scene=flow&start=MEMORY&memory=6&motion=full`: ảnh cuối thu nhỏ về bản đồ.
- `/tests/preview.html?scene=flow&start=EMPTY_STAR&motion=full`: camera → ảnh về sao → nối sao → lời chúc → ánh sao hội tụ → bánh.
- `/tests/preview.html?scene=flow&start=CAKE_SCENE&motion=full`: Your wishes → nhập/gửi → máy bay rời màn hình → thổi nến → thư → voice → lật trang kết.

Kiểm tra tại 375×667, 390×844 và 430×932. Ảnh không tràn ngang; caption ở trên điều hướng; camera và mic dừng khi rời bước. Máy bay phải bay khỏi màn hình trước khi đổi nút. Bao thư phải ra khỏi vùng đọc trước khi chữ/voice bắt đầu. Bố cục không dịch chuyển trong lúc voice chạy.

`App` không dùng fade bọc toàn bộ scene. `MemoryScene` dùng AnimatePresence cho đúng trang ảnh; `SkyChapter` giữ nguyên bản đồ; `CakeScene` và `LetterScene` ở cùng cây component đến cả `ENDING`. Geometry của ánh sáng hội tụ và lửa SVG lấy chung từ `src/lib/storyGeometry.js`.

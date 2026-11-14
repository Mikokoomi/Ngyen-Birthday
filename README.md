# Ngyen Birthday — Interactive Experience

Một câu chuyện sinh nhật tương tác dành cho Ngọc Yến. Người xem đi qua sáu ký ức, hoàn thiện chòm sao Nhân Mã, viết điều ước, thổi nến và mở lá thư có lời nhắn ghi âm. Sao M7 được giữ trên bản đồ mà không có cảnh ảnh riêng. Giao diện ưu tiên điện thoại.

## Chạy và kiểm tra

Yêu cầu Node.js 20 trở lên.

```bash
npm install
npm run dev
```

Mở địa chỉ Vite in ra trong terminal, thường là `http://127.0.0.1:5173/`. Kiểm tra bằng `npm run lint`, `npm run build` và `node --test tests/mediaDevices.test.js tests/voiceTiming.test.js`.

Trang xem nhanh từng cảnh chỉ hoạt động trong môi trường dev: `/tests/preview.html?scene=memory`, `stars`, `camera`, `birthday`, `cake`, `mic`, `letter`, `audio` hoặc `intro`. Thêm `&motion=full` để xem toàn bộ animation kể cả khi hệ điều hành bật giảm chuyển động.

## Toàn bộ flow

`src/App.jsx` điều phối bằng `experienceReducer` trong `src/constants/scenes.js`. Bầu trời chung được giữ xuyên suốt; không còn lớp fade toàn màn hình khi đổi state. Album giữ sao và điều hướng cố định, `SkyChapter` giữ bản đồ qua camera/lời chúc, `CakeScene` giữ bánh qua điều ước/lá thư/màn kết.

| Bước | Người xem nhìn thấy và làm gì | Điều kiện sang bước kế |
| --- | --- | --- |
| **Intro** | “1 món quà nhỏ của Minh Tuấn” hiện trên bầu trời. | Chạm sao; sao thu nhỏ thành điểm sáng dẫn vào album. |
| **Ký ức 1–6** | Sao và nền đứng yên; ảnh, caption trượt cùng một trang album. Trang 17/6 gồm hai ảnh cùng chuyển một khối. | Mỗi ảnh ở lại 1,5 giây sau khi tải và vào vị trí; mũi tên dưới cho lùi/tiến. Hướng trượt đổi theo mũi tên. Ảnh cuối thu nhỏ về sao M6 rồi mở bản đồ. |
| **Chòm sao còn thiếu** | Bản đồ người ngựa giương cung; sao C ở đầu mũi tên nhấp nháy nổi bật. | Có thể chạm C ngay khi bản đồ xuất hiện. Vòng sáng mở rộng thành camera. |
| **Camera** | Ưu tiên camera trước; chỉ bật chụp khi có frame thật. Chụp xong có ✓ giữ / × chụp lại. | Giữ ảnh: ảnh thu nhỏ bay về sao C. Không có nút bỏ qua theo cấu hình hiện tại; lỗi có nút thử lại camera. |
| **Chòm sao hoàn chỉnh** | Đợi ảnh đến sao C rồi mới vẽ đường nối. Sau đường cuối, toàn bộ hình Nhân Mã hiện cùng lúc. | Giữ 2 giây rồi lùi chòm sao vào nền của lời chúc. |
| **Chúc mừng sinh nhật** | 27/11, lời chúc và Ngọc Yến hiện phía trước bản đồ đã dịu sáng; sao băng vẫn bay qua nền. | Sau 3,6 giây, ánh sao hội tụ về đúng vị trí lửa nến. Lửa → cây nến → bánh xuất hiện nối tiếp. |
| **Bánh kem và điều ước** | Your wishes mở tờ giấy từ nếp gấp, bánh vẫn ở nền. Nút “Gửi” gấp giấy thành máy bay. | Máy bay bay theo đường cong ra khỏi màn hình trước khi hiện nút thổi nến; bánh không remount. |
| **Thổi nến** | Microphone hiệu chỉnh tiếng nền rồi nghe hơi thổi; có fallback chạm nếu lỗi hoặc chờ 5,5 giây. | Lửa rung/tắt, khói bay; sau 1,1 giây bánh lùi sang bên và phong thư trượt vào cạnh bánh. |
| **Phong thư và lời nhắn** | Chạm thư: focus vào giữa, bánh dịu xuống; nắp mở, bao thư trượt khỏi vùng đọc rồi giấy rút lên. Tiêu đề “And...”. | Voice chỉ bắt đầu sau khi giấy mở xong; bố cục đứng yên khi nghe. Phát/tạm dừng/tua được giữ; cuối thư có nút mũi tên. |
| **Kết** | Mũi tên lật trang thư sang mặt sau có lời chúc cuối. | “Xem lại từ đầu” đặt lại về Intro. |

Trong code: `INTRO → MEMORY → CONSTELLATION_REVEAL → EMPTY_STAR → CAMERA_CAPTURE → CONSTELLATION_COMPLETE → BIRTHDAY_REVEAL → LIGHT_GATHER → CAKE_SCENE → CANDLE_BLOW → LETTER_READY → LETTER_OPEN → VOICE_MESSAGE → ENDING`. `memoryIndex` chạy 0–5; quay lại không làm tăng trùng số ký ức đã xem.

### Chi tiết tương tác và dữ liệu

- Ảnh/caption/ngày lấy từ `src/config/memories.js`, ảnh cá nhân nằm trong `public/memories/`. Tọa độ được dùng chung với bản đồ trong `src/config/constellation.js`.
- Camera chỉ lưu ảnh trong state của trang, không upload. Tải lại/bắt đầu lại sẽ xóa ảnh khỏi phiên. Thiết bị phải cấp quyền camera và dùng localhost hoặc HTTPS.
- Nội dung điều ước nằm trong tờ giấy khi viết; sau khi gửi, tờ giấy bay đi và app không lưu hay gửi nội dung đó lên server. Cần nhập ít nhất một ký tự không phải khoảng trắng; giới hạn 220 ký tự.
- Phát hiện hơi thổi phân tích âm thanh mic tại chỗ, hiệu chỉnh tiếng nền khoảng 650 ms và yêu cầu tín hiệu duy trì khoảng 240 ms. App không ghi hay tải âm thanh mic lên server. Quyền camera/mic do trình duyệt và hệ điều hành kiểm soát; nên test trên `localhost` hoặc HTTPS.
- Lá thư phát `public/audio/letter.wav` theo `voiceSource` trong `src/config/birthdayConfig.js`. Chữ lấy từ `src/config/voiceTranscript.js`, chạy theo `audio.currentTime`; phân tích khoảng lặng trong file âm thanh để chữ dừng theo nhịp nghỉ. Đây là căn theo năng lượng âm thanh, không phải nhận dạng từng từ. Nếu phân tích không khả dụng, chữ theo các mốc thời gian đã khai báo. Nếu browser chặn phát tự động, người xem bấm nút phát; nếu file tải lỗi, toàn bộ chữ vẫn hiện để đọc và có thể đi tiếp.
- Font Mali ở `public/fonts/` cùng giấy phép OFL. Chế độ giảm chuyển động thay các đoạn zoom/bay/trượt bằng chuyển nhẹ, giữ đúng thứ tự và cleanup media/animation khi rời cảnh.

## Chỉnh nội dung

| Cần thay | File |
| --- | --- |
| Tên, câu chúc, nhãn các bước và đường dẫn ghi âm | `src/config/birthdayConfig.js` |
| Ảnh, caption và ngày sáu ký ức | `src/config/memories.js`, `public/memories/` |
| Điểm và cạnh của chòm sao | `src/config/constellation.js` |
| Câu chữ, khoảng thời gian và mốc từng từ của lời nhắn | `src/config/voiceTranscript.js` |
| Thứ tự chuyển state | `src/constants/scenes.js`, `src/App.jsx` |
| Animation và giao diện | Các component, `src/story-motion.css`, `src/experience-polish.css`, `src/index.css` |

Khi thay bản ghi dài hơn, cập nhật `voiceSource` và transcript tương ứng. Có thể thêm mốc từng từ vào `words` để chữ khớp giọng nói chính xác hơn. Xem `docs/ui-and-voice.md` để biết định dạng cue và giới hạn của việc phát hiện khoảng lặng.

## Công nghệ và phần cũ

React + Vite, Tailwind CSS 4, Motion for React, GSAP và Lucide React. Vault/két trong `src/components/vault/` và `src/scenes/VaultScene.jsx` là phần cũ được giữ để tái sử dụng; hiện không nằm trong flow sinh nhật. Các animation két dùng GSAP, còn flow chính được điều phối bằng React state và Motion.

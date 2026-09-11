# Ngyen Birthday — Interactive Experience

Một trải nghiệm sinh nhật dạng câu chuyện tương tác, thiết kế mobile-first với không khí cinematic, tối giản và riêng tư. Đây không phải landing page: mỗi scene là một chương của trải nghiệm.

## Stack

- React + Vite (JavaScript)
- Tailwind CSS 4
- Motion for React — chuyển scene, phản hồi keypad và trạng thái UI
- GSAP — cơ cấu khóa, tay cầm và cánh cửa két
- Lucide React — icon giao diện

## Chạy dự án

```bash
npm install
npm run dev
```

Để tạo bản production:

```bash
npm run build
```

## Cấu trúc

```text
src/
├── animations/          # GSAP timelines
├── assets/audio/        # Chỗ đặt âm thanh sau này
├── components/vault/    # Các phần vật thể két và keypad
├── config/              # Birthday code và timing
├── constants/           # Scene / state enums
├── scenes/              # Vault, Memory, Cake
├── App.jsx              # Scene controller tối giản
└── index.css            # Visual system và responsive styles
```

## Architecture scene

`App` dùng `useReducer` như một state machine duy nhất, không cần Router hay Redux:

`INTRO → MEMORY → CONSTELLATION_REVEAL → EMPTY_STAR → CAMERA_CAPTURE → CONSTELLATION_COMPLETE → BIRTHDAY_REVEAL → CAKE_SCENE → CANDLE_BLOW → LETTER_READY → LETTER_OPEN → VOICE_MESSAGE → ENDING`.

Vault cũ vẫn được giữ trong `src/components/vault` và `src/scenes/VaultScene.jsx` để có thể tái sử dụng, nhưng không còn nằm trong flow chính.

Scene Vault dùng state machine `LOCKED → ENTERING → VALIDATING → UNLOCKING → OPENING → OPENED`, cùng nhánh `INVALID`. Mã và timings nằm trong `src/config/birthdayConfig.js`, hiện đặt `BIRTHDAY_CONFIG.code = "2711"` (27/11), để tránh rải logic trong component.

## Trải nghiệm hiện tại

- 7 memory stars lấy dữ liệu từ `src/config/memories.js`; ảnh, caption và tọa độ không hardcode trong component.
- Sagittarius constellation dùng normalized coordinates và SVG line drawing responsive.
- Missing star mở camera trước, hỗ trợ capture/retake/confirm/skip và không upload ảnh.
- Cake, flame, microphone RMS + threshold-duration và fallback chạm để thổi.
- Envelope có flap/paper animation; voice player có play/pause/seek và transcript đồng bộ `audio.currentTime`.
- Cleanup MediaStream, AudioContext, requestAnimationFrame và animation lifecycle khi unmount.
- `prefers-reduced-motion`, `100dvh`, safe-area iPhone và touch targets mobile.

## Thay nội dung cá nhân

- Thay ảnh tại `public/memories/01.svg` đến `07.svg`, hoặc đổi paths trong `src/config/memories.js`.
- Sửa nội dung chung trong `src/config/birthdayConfig.js`.
- Sửa captions trong `src/config/memories.js`.
- Sửa transcript và timestamps trong `src/config/voiceTranscript.js`.

## Audio

Đặt bản thu thật tại `public/audio/letter.mp3`. Player không autoplay; audio chỉ phát sau khi người dùng bấm **Nghe nhé**. Nếu file chưa tồn tại hoặc tải lỗi, UI chuyển sang text fallback và vẫn cho phép đi đến Ending.

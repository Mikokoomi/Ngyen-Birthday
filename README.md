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

`App` quản lý scene duy nhất, không cần Router hay Redux: `VAULT → MEMORIES → CAKE → FINAL`.

Scene Vault dùng state machine `LOCKED → ENTERING → VALIDATING → UNLOCKING → OPENING → OPENED`, cùng nhánh `INVALID`. Mã và timings nằm trong `src/config/birthdayConfig.js`, hiện đặt `BIRTHDAY_CONFIG.code = "2711"` (27/11), để tránh rải logic trong component.

## Hiện đã hoàn thành

- Scene Vault fullscreen, tối ưu viewport mobile và desktop.
- Két CSS layered có outer shell, inner bevel, door frame, cửa dày, bản lề, khoang trong, chốt cơ khí và tay cầm.
- Keypad gắn trên cánh cửa, touch target 44px, có pressed state vật lý, keyboard focus và aria-label.
- Embedded digital display hiển thị dạng `__ / __`, `CHECK`, `ERROR`, `OPEN`; sai mã chỉ rung nhẹ chiếc két rồi reset.
- Một GSAP timeline điều phối thứ tự chốt trượt → tay cầm xoay → cửa nhả → ánh sáng khoang trong → cửa mở. Input bị khóa trọn sequence.
- Transition sang placeholder **Memory Universe** để xác thực flow scene.

## Roadmap

1. **Phase 1** — Vault UI + keypad + unlock animation (đã có).
2. **Phase 2** — Memory Universe: sao ảnh, tương tác ngôi sao `?`, chuyển ký ức.
3. **Phase 3** — Birthday Cake + blow detection; chỉ xin `navigator.mediaDevices.getUserMedia()` tại Cake Scene và dùng Web Audio API để đo amplitude.
4. **Phase 4** — Voice + synchronized text.
5. **Phase 5** — Polish animation/audio/mobile performance.

## Audio

`src/assets/audio/` đã được chuẩn bị cho keypad click, cơ cấu khóa, tiếng mở két, ambience, nhạc và voice. Không autoplay khi tải trang; audio chỉ nên bắt đầu sau tương tác người dùng.

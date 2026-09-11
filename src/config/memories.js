const memoryImage = (index) => `/memories/${String(index).padStart(2, '0')}.svg`

export const memories = [
  { id: 1, image: memoryImage(1), caption: 'Một ngày rất đỗi bình thường, nhưng đáng nhớ.', position: { x: 0.22, y: 0.33 } },
  { id: 2, image: memoryImage(2), caption: 'Có những nụ cười làm thời gian chậm lại.', position: { x: 0.36, y: 0.23 } },
  { id: 3, image: memoryImage(3), caption: 'Một góc quen, một câu chuyện cũ.', position: { x: 0.49, y: 0.37 } },
  { id: 4, image: memoryImage(4), caption: 'Những điều nhỏ bé vẫn luôn ở đây.', position: { x: 0.61, y: 0.28 } },
  { id: 5, image: memoryImage(5), caption: 'Ánh sáng của một ngày mình muốn giữ lại.', position: { x: 0.72, y: 0.43 } },
  { id: 6, image: memoryImage(6), caption: 'Một khoảnh khắc chỉ cần nhớ là đã thấy vui.', position: { x: 0.57, y: 0.57 } },
  { id: 7, image: memoryImage(7), caption: 'Và rồi, những ký ức tìm thấy nhau.', position: { x: 0.39, y: 0.58 } },
]

import { constellationPoints } from './constellation.js'

const memoryContent = [
  { id: 1, title: '19/3', image: '/memories/19-3.png', orientation: 'portrait', caption: 'Lần gặp lại Ngyn sau 3 năm nèeee' },
  { id: 2, title: '5/4', image: '/memories/5-4.png', orientation: 'portrait', caption: 'Mtuan make xong Ngyen có em gái luon' },
  { id: 3, title: '26/4', image: '/memories/26-4.png', orientation: 'landscape', caption: 'Được cả mẫu ảnh guide cách chụp hình' },
  { id: 4, title: '17/6', image: '/memories/17-6-couple.png', images: ['/memories/17-6-couple.png', '/memories/17-6-2.png'], orientation: 'portrait', caption: 'Nhớ uống nước đủ nhóo' },
  { id: 5, title: '6/8', image: '/memories/6-8.png', orientation: 'portrait', caption: 'Sinh nhật mtuan part 1' },
  { id: 6, title: '19/8', image: '/memories/19-8.png', orientation: 'portrait', caption: 'Sinh nhật mtuan part 2' },
]

// Use the same coordinates as the final map instead of maintaining two layouts.
export const memories = memoryContent.map((memory, index) => ({
  ...memory,
  position: { x: constellationPoints[index].x, y: constellationPoints[index].y },
}))

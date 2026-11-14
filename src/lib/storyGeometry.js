// Shared coordinates keep the light handoff exactly on the rendered candle.
export function cakePlacement(width, height) {
  const size = Math.min(width * .88, height * .48, 390)
  const top = height * .32
  return { size, top, flame: { x: width / 2, y: top + size * 57 / 400 } }
}

export function skyPlacement(width, height, point) {
  const size = Math.min(width * .9, height * .76, 620)
  return { x: (width-size)/2 + point.x*size, y: (height-size)/2 + point.y*size }
}

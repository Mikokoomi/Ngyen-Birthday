// A celestial centaur archer, with the star chart laid over an anatomical
// line drawing. Both layers use this same 100×100 coordinate system.
// M1–M6 have photo memories. M7 stays on the chart as a star without a photo scene.
export const constellationPoints = [
  { id: 'M1', x: .44, y: .25, role: 'drawing-elbow' },
  { id: 'M2', x: .51, y: .34, role: 'shoulder' },
  { id: 'M3', x: .60, y: .47, role: 'waist' },
  { id: 'M4', x: .785, y: .322, role: 'bow-grip' },
  { id: 'M5', x: .82, y: .555, role: 'lower-bow' },
  { id: 'M6', x: .33, y: .57, role: 'horse-rump' },
  { id: 'M7', x: .41, y: .91, role: 'hind-hoof' },
  { id: 'S1', x: .465, y: .285, role: 'upper-arm', support: true },
  { id: 'S2', x: .55, y: .37, role: 'chest', support: true },
  { id: 'S3', x: .59, y: .33, role: 'drawing-hand', support: true },
  { id: 'S4', x: .645, y: .48, role: 'abdomen', support: true },
  { id: 'S5', x: .56, y: .515, role: 'hip', support: true },
  { id: 'S6', x: .58, y: .57, role: 'foreleg-root', support: true },
  { id: 'S7', x: .72, y: .43, role: 'bow-branch', support: true },
  { id: 'S8', x: .755, y: .545, role: 'lower-bow-joint', support: true },
  { id: 'S9', x: .745, y: .65, role: 'bow-recurve', support: true },
  { id: 'S10', x: .785, y: .715, role: 'bow-tip', support: true },
  { id: 'S11', x: .365, y: .79, role: 'hind-knee', support: true },
  { id: 'S12', x: .535, y: .83, role: 'fore-knee', support: true },
  { id: 'S13', x: .55, y: .94, role: 'fore-hoof', support: true },
  { id: 'C', x: .91, y: .32, role: 'arrow-tip', missing: true },
]

export const constellationPointById = Object.fromEntries(constellationPoints.map(point => [point.id, point]))

// The golden chart follows the reference's shoulder → torso → horse/legs
// branches; the separate moonlit drawing supplies the detailed silhouette.
export const constellationEdges = [
  { from: 'M1', to: 'S1' },
  { from: 'S1', to: 'M2' },
  { from: 'M2', to: 'S2' },
  { from: 'S2', to: 'S3' },
  { from: 'S2', to: 'M3' },
  { from: 'M3', to: 'S4' },
  { from: 'S4', to: 'S7' },
  { from: 'S7', to: 'M4' },
  { from: 'M3', to: 'S5' },
  { from: 'S5', to: 'S6' },
  { from: 'S5', to: 'M6' },
  { from: 'M6', to: 'S11' },
  { from: 'S11', to: 'M7' },
  { from: 'S6', to: 'S12' },
  { from: 'S12', to: 'S13' },
  { from: 'S7', to: 'S8' },
  { from: 'S8', to: 'M5' },
  { from: 'M5', to: 'S9' },
  { from: 'S8', to: 'S9' },
  { from: 'S9', to: 'S10' },
  { from: 'S3', to: 'M4', group: 'arrow' },
  { from: 'M4', to: 'C', group: 'arrow' },
]

export function constellationPath({ from, to }) {
  const a = constellationPointById[from], b = constellationPointById[to]
  return `M${a.x * 100} ${a.y * 100} L${b.x * 100} ${b.y * 100}`
}

// Code-native vector artwork, drawn for this composition: profile, curls,
// beard, fingers, muscles, four articulated legs, hooves and a recurved bow.
// Fine interior strokes stay quieter than the contour and the golden stars.
export const constellationDetails = [
  // Head in right-facing profile and curls.
  { id: 'hair-contour', d: 'M52.8 24.8 Q51 24.2 51.6 22.8 Q50.6 22.3 51.8 20.8 Q51 19.7 52.4 18.7 Q51.9 17.3 53.5 17 Q53.3 15.8 55 15.6 Q55.6 14.4 57 15 Q58.3 14.5 59.2 15.5 Q60.7 14.8 61.2 16.4 Q62.7 16.2 62.2 17.8 Q63.2 18.5 62.3 19.5' },
  { id: 'face-profile', d: 'M61.8 19.3 Q61.2 20.7 61.6 22 L62.4 23.7 Q62.5 24.1 61.2 24.2 L61.3 25.4 Q61.6 26.3 60.6 26.8 L59.5 27.9 Q58.4 28.3 57.2 26.8' },
  { id: 'face-ear', d: 'M56 21.7 Q54.4 20.4 54 22 Q53.8 23.6 55.5 24.5 M55.5 22.3 Q54.8 21.8 55 23' },
  { id: 'curls-left', d: 'M52.1 23.2 Q53 22.3 52.8 21 Q52.9 19.8 54.1 19.4 M52.8 24.4 Q54.3 24.4 54.5 25.7 L55.7 26.2 M53.5 18.6 Q54.7 18 54.7 17.3 L56 16.8' , faint: true },
  { id: 'curls-top', d: 'M55.1 18.9 Q55.4 17.5 56.9 17.5 Q57.8 17.6 58.1 16.7 M57.3 19.4 Q58.4 19.1 58.5 18.2 Q59.2 17.4 59.6 18.5 Q60 19.3 60.8 18.7 M56.4 20 Q56.7 19.4 57.5 19.8' , faint: true },
  { id: 'eye-brow', d: 'M58.2 20.6 60 20.4 M58.6 21.3 Q59.4 20.9 60.1 21.2 M59.1 21.2 Q58.8 22.3 59.5 22.3 Q60 22.1 59.7 21.2' , faint: true },
  { id: 'mouth', d: 'M60 24.8 61.2 24.7 M60.3 25.6 61.2 25.5' , faint: true },
  { id: 'beard', d: 'M55.7 24 Q55.1 25.1 56 25.8 L56 26.6 56.9 26.3 57.2 27.3 58 27 58.4 27.9 59.1 27.5 59.6 28.2 60 27.2 M56.2 24.8 57.2 26 M57 24.5 Q56.8 25.5 57.9 26.4 M58 25.5 58.6 26.8 M59.2 26 59.4 27.2' , faint: true },
  { id: 'neck', d: 'M54.7 25.3 Q55.3 27 54.4 28.7 M58.5 28 Q58.8 29.2 60 30.3' },
  // Bent drawing arm, shoulder and fist at the bowstring.
  { id: 'drawing-arm-top', d: 'M55 29 Q50.1 25.7 46.2 24.5 Q43.7 23.9 43 25.1 Q42.8 27.1 44.7 29.5 Q46.3 31.5 49 32.7 L50 35.1' },
  { id: 'drawing-arm-inner', d: 'M45.7 27.8 Q49.6 29.8 54.8 30 L57.7 30.9 M48.6 31.6 Q51.5 30.4 54.9 31.1 M50.8 29.5 Q52.2 30.6 53.3 30.2' , faint: true },
  { id: 'drawing-fist', d: 'M55.4 29.7 Q56.8 29.1 57.8 30 L59.5 30.6 Q60.6 31.6 59.7 33.5 L59.2 33.5 59.2 31.5 M58.5 31.2 58.6 33.8 Q57.9 34.5 57.5 33.4 L57.2 31.8 M56.8 31.6 57 33 Q56.9 33.8 56.2 33.1 L55.5 32.3' },
  // Extended arm, knuckles and fingers wrapped around the bow.
  { id: 'extended-arm-top', d: 'M60 31 Q63.1 30.8 66.4 33 Q70.8 34.3 74.7 34.4 L78 33.6' },
  { id: 'extended-arm-bottom', d: 'M62.5 37.2 Q67 38.4 71.6 37.9 L78.7 37.2 Q80 37.5 80.3 36.7' },
  { id: 'extended-arm-muscles', d: 'M63.6 32.7 Q65.2 34.6 68 35.4 M69.4 35.3 Q72.3 36.1 75.9 35.4 M65.5 36.9 Q67 37.4 69.5 37.1' , faint: true },
  { id: 'bow-hand', d: 'M78 33.6 Q78.7 32.6 79.8 33.2 L80.6 34 Q81 34.8 80.2 35 L79.2 35.1 Q80.9 34.8 81 35.8 Q81 36.5 79.9 36.5 Q81.3 36.6 81 37.5 Q80.8 38 79.7 37.8 Q81 38.3 80.5 39 Q79.8 39.5 78.8 38.4 L78.4 36.7' },
  // Human torso and its gradual join into the horse chest.
  { id: 'torso-back', d: 'M50 35.1 Q49.9 39 50.8 42.4 Q51.7 46.6 49.9 49.3 L49 50.2' },
  { id: 'torso-front', d: 'M62.6 36.7 Q61.5 41.6 61.8 45.1 Q62.7 48.9 61.5 52.9 L60.8 58.7' },
  { id: 'chest-muscles', d: 'M54 34.6 Q55.1 34.4 56.4 35.8 M53.1 38.7 Q54.5 41.8 57.2 41.4 M58.4 41.5 Q60.1 41.4 61 40.4 M55.9 37.9 Q55.8 38.6 55.4 38.8' , faint: true },
  { id: 'abdomen-muscles', d: 'M56.4 43.4 Q55.6 44.7 55.8 46.5 M58.3 43.4 Q59.2 44.3 58.9 46.6 M57.3 47.2 Q56.6 48.4 57.4 49.3 M60.3 47 Q59.5 49.3 59.8 50.6' , faint: true },
  { id: 'hip-muscles', d: 'M53.9 52.3 Q55 54.1 57.3 55.5 M55.7 53.2 Q57.7 55.1 58.6 58.8 M60 53 Q59.4 56.1 60 59.2' , faint: true },
  // Broad horse barrel, flank and flowing tail.
  { id: 'horse-back', d: 'M49 50.2 Q43.8 52.9 37.6 52.1 Q31 50.5 27 53.2 L25.7 55.2' },
  { id: 'horse-rump', d: 'M25 57 Q23.3 61.5 25.6 65 Q27.3 67.9 30.6 71.2' },
  { id: 'horse-belly', d: 'M34.7 69.5 Q42 72.7 51.7 69.6 M51.7 68 Q51.6 70.1 54.2 71.7' },
  { id: 'horse-flank', d: 'M31.6 58.9 Q35.5 61.5 35 64.4 M33.6 65.2 Q34.8 69 32.9 72.1 M28.4 66.5 Q30.1 68.6 31 70.8' , faint: true },
  { id: 'tail-contour', d: 'M25.1 56 Q22.3 56.8 19.2 56.3 Q15.7 55.6 12.9 58.4 Q9.8 61.2 8 63.2 M24.8 57.4 Q21.8 58 20 60.3 Q17.7 63 12.6 64.5' },
  { id: 'tail-strands', d: 'M20.1 57.6 Q16.2 57.1 13.9 60.3 Q11.8 62 9 64.8 M21.3 58 Q18.4 59 15.9 61.5 Q13.3 63.7 10.3 65.2 M19.3 60.7 Q17.8 63.8 13.8 65.6' , faint: true },
  // Hind legs, hocks, fetlocks and split hoof edges.
  { id: 'hind-leg-near', d: 'M32.9 72.1 L31.2 77.9 Q31 79.7 33.2 81.7 L37 85.6 Q39.6 87.5 41.3 90.4 L42.2 92.2 Q41.9 94 39.2 94.1 L37.9 92.9 Q36 89.5 33.8 87.3 L29.5 84 Q26.8 82.1 27.6 79.5 L29.4 75.4 30.6 71.2' },
  { id: 'hind-leg-far', d: 'M26.5 66.4 Q25.7 69 27.5 72.7 L31.2 77 M29.4 83.9 Q29.1 86 32 87.5 L35.3 89.3 Q36.1 90.8 37.9 91.4 M30.2 85.5 33.9 88.5' , faint: true },
  { id: 'hind-hoof', d: 'M38 90.9 Q39.7 89.5 41.3 90.4 M39.1 92 40.4 94 M40.2 90.5 41.5 92.7' , faint: true },
  { id: 'hind-hock', d: 'M30.6 77.7 Q32.1 78.3 33 79.8 M34.6 82.4 Q36.2 83 37.5 85.5' , faint: true },
  // The lifted front leg gives the figure its forward, rearing posture.
  { id: 'fore-leg-far', d: 'M58.8 60.2 Q57.8 64.4 57.7 66.5 Q57.5 69.3 59.5 72.2 L61.6 76.4 Q62.5 78 60.9 79.5 L56.8 82.2 54 84.3 Q51.7 85.5 50.3 84.6 L50.5 82.5 Q51.2 80.9 53.2 81 L56.3 78.9 58 76.4 Q56.4 74.3 54.8 72.5 L53.5 70.6' },
  { id: 'fore-hoof-far', d: 'M52.1 81.3 Q53.1 82.7 53 84.9 M50.6 82.5 52.4 82.1' , faint: true },
  { id: 'fore-leg-near', d: 'M60.8 58.7 Q62.9 62.9 61.1 66.5 Q59.9 69.2 61.3 72.6 L63.6 76.8 Q65.4 79.7 63.2 82.6 L60.5 85.9 Q59.3 87.8 58.8 91.5 L58.1 94.2 Q56.7 95.6 54.1 95 L54 92.7 Q55.3 90.3 56.2 87.7 L57.5 83.3 Q58.9 81.3 60.2 79.9 Q61.2 78.6 59.5 76.9 L56.6 73.4 Q53.7 70.9 53.6 67.5' },
  { id: 'fore-leg-tendons', d: 'M60.2 63.4 Q58.1 65.7 58.3 67.4 M59.6 70.5 Q59.8 73.6 61.2 75.8 M62.4 79.9 Q61 82 59.8 82.8 M57.9 87.6 56.3 91.3' , faint: true },
  { id: 'fore-hoof-near', d: 'M54.4 92.4 Q56.4 91.7 58.7 91.7 M56.2 92.3 56.2 95.1 M54.2 93.7 55.6 93.4' , faint: true },
  // Recurved bow, taut string, arrow shaft and fletching.
  { id: 'bow-outer', d: 'M68.8 4 Q67.5 4.9 67.6 7.7 Q67.2 12.7 73.9 17.7 C80.3 22.3 83.9 26.8 78.5 32.2 Q80.4 34 80.2 36.5 C84.6 42.4 86.1 49.9 82 55.5 Q80.1 60.5 77.3 64.4 Q74.6 68.4 78.5 71.5' },
  { id: 'bow-inner', d: 'M68.8 4 Q67.9 9.4 73 13.7 C81.3 19.1 87.2 25.7 80.1 32.3 M80.2 39.2 C82.7 43.8 83.1 49.7 80.7 54.9 Q78.6 60.3 75.6 64.9 Q73.6 69.2 78.5 71.5' },
  { id: 'bowstring', d: 'M67.6 7.7 59 33 78.5 71.5', faint: true },
  { id: 'arrow-shaft', d: 'M60.1 31.4 86.3 32 M60 32.1 86.1 32.7', arrow: true },
  { id: 'arrowhead', d: 'M84.6 30 91 32 84.6 34 85.6 32Z', arrow: true },
  { id: 'fletching', d: 'M63.3 31.5 62.2 30.7 M64.2 32.3 65.3 33.4', faint: true, arrow: true },
]

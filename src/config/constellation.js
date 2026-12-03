// M1–M6 preserve the existing album order; M7/M8 are map-only memories, outside the automatic album.
export const constellationPoints = [
  { id:'M1', x:0.655, y:0.373, scattered:{x:0.15,y:0.28}, memoryIndex:0 },
  { id:'M2', x:0.456, y:0.453, scattered:{x:0.42,y:0.15}, memoryIndex:1 },
  { id:'M3', x:0.348, y:0.418, scattered:{x:0.31,y:0.67}, memoryIndex:2 },
  { id:'M4', x:0.217, y:0.487, scattered:{x:0.74,y:0.4}, memoryIndex:3 },
  { id:'M5', x:0.266, y:0.598, scattered:{x:0.18,y:0.86}, memoryIndex:4 },
  { id:'M6', x:0.698, y:0.826, scattered:{x:0.54,y:0.56}, memoryIndex:5 },
  { id:'M7', x:0.802, y:0.626, scattered:{x:0.83,y:0.77}, mapMemory:{title:'29/3',image:'/memories/29-3.png',caption:'Được Ngyen dẫn đi bến Hàm Nghi ngắm hoa nè'} },
  { id:'M8', x:0.733, y:0.595, scattered:{x:0.58,y:0.86}, mapMemory:{title:'11/4',image:'/memories/11-4.png',caption:'Yến Ngọc vs Tuấn Minh'} },
  { id:'C', x:0.815, y:0.153, scattered:{x:0.815,y:0.153}, missing:true },
]
export const constellationPointById = Object.fromEntries(constellationPoints.map(point => [point.id, point]))
// Eight stars form Sagittarius's Teapot, with a branch to the camera at Polis.
export const constellationEdges = [
  ['M8','M1'], ['M1','M2'], ['M2','M8'],
  ['M2','M3'], ['M3','M4'], ['M4','M5'], ['M5','M2'],
  ['M5','M6'], ['M6','M8'], ['M8','M7'], ['M7','M6'],
  ['M1','C'],
].map(([from,to]) => ({ from,to }))

export function constellationPath({ from, to }) {
  const a = constellationPointById[from]
  const b = constellationPointById[to]
  return 'M'+a.x*100+' '+a.y*100+' L'+b.x*100+' '+b.y*100
}

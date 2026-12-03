// Partition nearby 44px targets at their perpendicular bisectors. Each center
// belongs to exactly one star even when the image is small on a phone.
export function constellationHitArea(point, points, width) {
  let polygon = [[-22,-22],[22,-22],[22,22],[-22,22]]
  for (const other of points) {
    if (other.id === point.id) continue
    const dx=(other.x-point.x)*width, dy=(other.y-point.y)*width
    const limit=(dx*dx+dy*dy)/2
    const output=[]
    for(let i=0;i<polygon.length;i++) {
      const a=polygon[i],b=polygon[(i+1)%polygon.length]
      const fa=a[0]*dx+a[1]*dy-limit,fb=b[0]*dx+b[1]*dy-limit
      if(fa<=0) output.push(a)
      if((fa<0&&fb>0)||(fa>0&&fb<0)) {
        const t=fa/(fa-fb)
        output.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
      }
    }
    polygon=output
  }
  return `polygon(${polygon.map(([x,y])=>`${x+22}px ${y+22}px`).join(',')})`
}

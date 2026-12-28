/** Optional publication display detail. Relation records and edge counts remain independent. */
type Point = readonly [number, number]

export interface TargetVueLocalDisplay {
  mark: { polygonArchivePanelPx: readonly Point[]; color: string; opacity: number }
  path: { polylineArchivePanelPx: readonly Point[]; color: string; opacity: number; widthArchiveNativePx: number } | null
  guideGrid: { centerArchivePanelPx: Point; widthNativePx: number; color: string; inclinedAngleDeg: 60 }
}

const panelOrigin: Point = [1424, 0]
const coordinate = ([x,y]: Point) => `${x+panelOrigin[0]},${y+panelOrigin[1]}`
const points = (values: readonly Point[]) => values.map(coordinate).join(' ')

export function targetVueLocalDisplayGeometry(profile: TargetVueLocalDisplay) {
  const grid=profile.guideGrid
  const [x,y]=grid.centerArchivePanelPx
  const lines=[0,1,-1].map(factor => {
    const angle=factor*grid.inclinedAngleDeg*Math.PI/180
    const dx=45*Math.cos(angle),dy=45*Math.sin(angle)
    return {points:points([[x-dx,y-dy],[x+dx,y+dy]]),fill:'none',stroke:grid.color,'stroke-width':grid.widthNativePx}
  })
  const path=profile.path
  return {underlay:lines, overlayPath:path ? {points:points(path.polylineArchivePanelPx),fill:'none',stroke:path.color,
    'stroke-width':path.widthArchiveNativePx,'stroke-opacity':path.opacity,'stroke-linejoin':'round' as const,
    'stroke-linecap':'round' as const} : null,
    overlayMark:{points:points(profile.mark.polygonArchivePanelPx),fill:profile.mark.color,'fill-opacity':profile.mark.opacity}}
}

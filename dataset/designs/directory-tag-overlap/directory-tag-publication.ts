import type { DirectoryTagInput } from './directory-tag-overlap'

type Pair = readonly [number, number]
type Box = readonly [number, number, number, number]
type Color = readonly [number, number, number]
type EdgeColors = readonly [Color, Color, Color, Color]

interface NativeEdge {
  gridBounds: Box
  edgeColor: EdgeColors
}

export interface TagOverlapPublicationProfile {
  tileSize: Pair
  pageImageBounds: Box
  sourceWindowOrigin: Pair
  rectangles: { outer: NativeEdge; inner?: NativeEdge }
}

type Observation = Extract<DirectoryTagInput, { inputKind: 'display-proxy' }>
const roles = ['outer', 'inner'] as const
const ints = (value: unknown, count: number): value is number[] =>
  Array.isArray(value) && value.length === count && value.every(Number.isSafeInteger)

export function validateDirectoryTagPublication(source: Observation) {
  const profile = source.publication
  if (!profile || !ints(profile.tileSize, 2) || !profile.tileSize.every(n => n > 0 && n <= 2048) ||
      !ints(profile.pageImageBounds, 4) || !ints(profile.sourceWindowOrigin, 2) ||
      !ints(source.layout.frame, 2) || !source.layout.frame.every(n => n > 0 && n <= 2048) ||
      !profile.rectangles) throw new RangeError('Invalid published directory tag parameters.')
  const [left, top, right, bottom] = profile.pageImageBounds
  const [x, y] = profile.sourceWindowOrigin
  const [width, height] = source.layout.frame
  if (x < left || y < top || x + width > right || y + height > bottom)
    throw new RangeError('Original directory tag frame extends beyond the published figure.')
  for (const role of roles) {
    const target = source.display[role], edge = profile.rectangles[role]
    if (target === null && edge === undefined) continue
    if (!target || !edge || !ints(edge.gridBounds, 4) || !Array.isArray(edge.edgeColor) ||
        edge.edgeColor.length !== 4 ||
        !edge.edgeColor.every(c => ints(c, 3) && c.every(v => v >= 0 && v <= 255)))
      throw new RangeError('Published directory tag color borders and rectangles disagree.')
    const [u, v, w, h] = target.box
    const measured = [Math.floor(u), Math.floor(v), Math.floor(u + w) + 1, Math.floor(v + h) + 1]
    const [l, t, r, b] = edge.gridBounds
    if (l < 0 || t < 0 || r > profile.tileSize[0] || b > profile.tileSize[1] || r - l < 2 || b - t < 2 ||
        !measured.every((value, i) => edge.gridBounds[i] === value))
      throw new RangeError('Source directory tag color borders no longer match the dimensions.')
  }
  return profile
}

function color(hex:string):Color {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as unknown as Color
}

function rect(box:Box):Box {
  const [x,y,w,h] = box.map(Math.round)
  return [x!,y!,x!+w!,y!+h!]
}

export function rasterizeDirectoryTagPublication(source: Observation) {
  const profile = validateDirectoryTagPublication(source)
  const [tileWidth,tileHeight] = profile.tileSize
  const [width,height] = source.layout.frame
  const [pageLeft,pageTop,pageRight,pageBottom] = profile.pageImageBounds
  const [shiftX,shiftY] = profile.sourceWindowOrigin
  const tile = new Uint8Array(tileWidth * tileHeight * 3)
  const background = color(source.display.background)
  for (let i=0;i<tile.length;i+=3) tile.set(background,i)
  const at = (x:number,y:number) => (y*tileWidth+x)*3
  function fill([l,t,r,b]:Box, rgb:Color) {
    for (let y=Math.max(0,t);y<Math.min(b,tileHeight);++y)
      for (let x=Math.max(0,l);x<Math.min(r,tileWidth);++x)
        tile.set(rgb,at(x,y))
  }
  for (const role of roles) {
    const target = source.display[role], edge = profile.rectangles[role]
    if (!target || !edge) continue
    const [l,t,r,b] = edge.gridBounds
    const [left,top,right,bottom] = edge.edgeColor
    const corners = [[l,t,left,top],[r-1,t,right,top],[l,b-1,left,bottom],[r-1,b-1,right,bottom]] as const
    const keys = corners.map(([x,y]) => at(x,y))
    const under = keys.map(i => tile.slice(i,i+3))
    fill(edge.gridBounds,color(target.color))
    fill([l,t,l+1,b],left)
    fill([l,t,r,t+1],top)
    fill([r-1,t,r,b],right)
    fill([l,b-1,r,b],bottom)
    corners.forEach(([, , xo, yo], j) => {
      const i = keys[j]!, bg = under[j]!
      for (let c=0;c<3;++c) {
        const u=xo[c]!, v=yo[c]!, w=bg[c]!
        tile[i+c]=Math.abs(u-w)<Math.abs(v-w) ? u : v
      }
    })
  }
  for (const item of source.display.context) fill(rect(item.box),color(item.color))
  const bytes = new Uint8ClampedArray(width*height*4)
  const lerp = (a:number,b:number,t:number) => a + Math.floor((b-a)*t)
  for (let y=0;y<height;++y) {
    const v=(y+.5+shiftY-pageTop)*tileHeight/(pageBottom-pageTop)-.5
    const k=Math.floor(v), fy=v-k
    const y0=Math.max(0, Math.min(tileHeight-1,k)), y1=Math.min(tileHeight-1,k+1)
    for (let x=0;x<width;++x) {
      const u=(x+.5+shiftX-pageLeft)*tileWidth/(pageRight-pageLeft)-.5
      const l=Math.floor(u), fx=u-l
      const x0=Math.max(0, Math.min(tileWidth-1,l)), x1=Math.min(tileWidth-1,l+1)
      const a=at(x0,y0), b=at(x1,y0), c=at(x0,y1), d=at(x1,y1)
      const j=(y*width+x)*4
      for (let channel=0;channel<3;++channel)
        bytes[j+channel]=lerp(lerp(tile[a+channel]!,tile[b+channel]!,fx),lerp(tile[c+channel]!,tile[d+channel]!,fx),fy)
      bytes[j+3]=255
    }
  }
  return {width,height,bytes}
}

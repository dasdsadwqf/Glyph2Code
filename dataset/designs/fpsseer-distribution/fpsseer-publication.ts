import { fpsseerDistributionGeometry, type FpsseerDistributionData } from './fpsseer-distribution.ts'

type Pair = readonly [number, number]
type Bounds = readonly [number, number, number, number]

interface FpsseerPublicationFrame {
  readonly sourceKey: string
  readonly nativeImageSize: Pair
  readonly nativeToPageScale: Pair
  readonly nativeToPageOffset: Pair
  readonly framePageBounds: Bounds
  readonly localOrigin: Pair
}

interface CumulativePublication extends FpsseerPublicationFrame {
  readonly diskCenterOffset: Pair
  readonly diskRadiusOffset: number
  readonly diskMixing: readonly number[]
  readonly profileMixing: readonly number[]
  readonly wrapStyle?: {
    readonly seamMixing: readonly Pair[]
    readonly cap: {
      readonly axisOffset: number
      readonly transverse: readonly Pair[]
      readonly slope: number
      readonly intercept: number
      readonly end: number
      readonly lightening: number
    }
  }
}

type Ink = readonly [strokeWidth: number, outerBlur: number, innerBlur: number]

interface AbsolutePublication extends FpsseerPublicationFrame {
  readonly annotationRule?: readonly [left: number, top: number, bottom: number]
  readonly outline: {
    readonly observedBearingRadians: readonly number[]
    readonly observedRelativeRadius: readonly number[]
    readonly ink: readonly Ink[]
    readonly observedStroke: string
    readonly registeredRadii: readonly (number | null)[]
  }
}

export type FpsseerPublication = CumulativePublication | AbsolutePublication

const fixedScale = 2 ** 14
const mixSpacing = .25

function axis(size: number, gain: number, start: number, cut: number, end: number) {
  // The source PDF image omits the Interpolate flag and exceeds 2x enlargement.
  // A coordinate-coded PDF control independently verified the nearest-sample phase.
  const left = Math.floor(start)
  const extent = Math.ceil(start + size * gain) - left
  const inverse = Math.fround(size / extent)
  const initial = Math.trunc(inverse * (fixedScale / 2))
  const step = Math.trunc(inverse * fixedScale)
  return Array.from({length: end - cut}, (_, i) => Math.floor((initial + (cut + i - left) * step) / fixedScale))
}

function distanceToPolygon(x: number, y: number, points: readonly Pair[]) {
  let inside = false
  let closest = Infinity
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[j], [bx, by] = points[i]
    const vx = bx - ax, vy = by - ay
    const length2 = vx * vx + vy * vy
    const at = length2 ? Math.min(1, Math.max(0, ((x - ax) * vx + (y - ay) * vy) / length2)) : 0
    const dx = x - ax - at * vx, dy = y - ay - at * vy
    closest = Math.min(closest, dx * dx + dy * dy)
    if ((ay > y) !== (by > y) && x < ax + (y - ay) * vx / vy) inside = !inside
  }
  return Math.sqrt(closest) * (inside ? 1 : -1)
}

function transfer(coefficients: readonly number[], distance: number) {
  const last = coefficients.length - 1
  const at = Math.max(0, Math.min(last, distance / mixSpacing + last / 2))
  const index = Math.floor(at)
  if (index === last) return coefficients[last]
  return coefficients[index] + (coefficients[index + 1] - coefficients[index]) * (at - index)
}

function measuredMix(knots: readonly Pair[], x: number, outsideRight?: number) {
  if (x <= knots[0][0]) return knots[0][1]
  for (let i = 1; i < knots.length; i++) {
    const [end, value] = knots[i]
    if (x > end) continue
    const [start, previous] = knots[i - 1]
    return previous + (value - previous) * (x - start) / (end - start)
  }
  return outsideRight ?? knots[knots.length - 1][1]
}

function validKnots(knots: readonly Pair[]) {
  return knots.length >= 2 && knots.every(([x,y],i) => Number.isFinite(x) && Number.isFinite(y) &&
    (i === 0 || x > knots[i - 1][0]))
}

function wrapInk(wrap: NonNullable<CumulativePublication['wrapStyle']>, points: readonly Pair[]) {
  const {seamMixing, cap} = wrap
  if (!validKnots(seamMixing) || !validKnots(cap.transverse) ||
      ![cap.axisOffset,cap.slope,cap.intercept,cap.end,cap.lightening].every(Number.isFinite) ||
      cap.slope <= 0 || cap.intercept < 0 || cap.lightening < 0 || cap.lightening > 1) {
    throw Error('Invalid cumulative frame rate contour closure parameters.')
  }
  const [x0,y0] = points[points.length - 1], [x1,y1] = points[0]
  const dx = x1 - x0, dy = y1 - y0, length = Math.hypot(dx,dy)
  return (x: number, y: number, distance: number, ordinary: number) => {
    const projection = length > 0 ? ((x - x0) * dx + (y - y0) * dy) / (length * length) : -1
    const offset = length > 0 ? ((y - y0) * dx - (x - x0) * dy) / length : 0
    const nearestWrap = projection >= 0 && projection <= 1 && Math.abs(offset) < 4.25 &&
      Math.abs(Math.abs(offset) - Math.abs(distance)) <= .0001
    const vertical = y - y0
    const aperture = vertical <= cap.end ? measuredMix(cap.transverse, Math.abs(x - x0 - cap.axisOffset), 0) : 0
    const blue = Math.max(0, cap.intercept + vertical * cap.slope)
    return {
      mix: nearestWrap ? measuredMix(seamMixing,offset) : ordinary,
      haloLight: blue > 0 ? cap.lightening * aperture : 0,
      haloBlue: blue * aperture,
    }
  }
}

function rgb(hex: string) {
  if (!/^#[\da-f]{6}$/i.test(hex)) throw Error('Published cumulative frame rate colors must be RGB.')
  return [1,3,5].map(start => Number.parseInt(hex.slice(start,start+2),16))
}

function renderCumulative(data: FpsseerDistributionData, recipe: CumulativePublication) {
  if (data.inputKind !== 'display-proxy' || data.display?.id !== recipe.sourceKey || data.options.mode !== 'cumulative') {
    throw Error('Published cumulative frame rate settings must match the identified source window.')
  }
  const geometry = fpsseerDistributionGeometry(data)
  const [originX,originY] = recipe.localOrigin
  const [left,top,right,bottom] = recipe.framePageBounds
  const [w,h] = recipe.nativeImageSize, [xGain,yGain] = recipe.nativeToPageScale, [xOffset,yOffset] = recipe.nativeToPageOffset
  const width = right - left, height = bottom - top
  if (![w,h,originX,originY,left,top,right,bottom].every(Number.isSafeInteger) ||
      ![xGain,yGain,xOffset,yOffset,...recipe.diskCenterOffset,recipe.diskRadiusOffset].every(Number.isFinite) ||
      w <= 0 || h <= 0 || xGain <= 2 || yGain <= 2 || width <= 0 || height <= 0 || width * height > 1_000_000 ||
      geometry.frame[0] !== width || geometry.frame[1] !== height || !geometry.baseFill || !geometry.polygon ||
      recipe.diskMixing.length !== 25 || recipe.profileMixing.length !== 33 ||
      ![...recipe.diskMixing,...recipe.profileMixing].every(value => Number.isFinite(value) && value >= -.5 && value <= 1.5)) {
    throw Error('Invalid published cumulative frame rate range or sampling parameters.')
  }
  const cx = geometry.layout.center[0] + recipe.diskCenterOffset[0]
  const cy = geometry.layout.center[1] + recipe.diskCenterOffset[1]
  const radius = geometry.outerRadius + recipe.diskRadiusOffset
  if (radius <= 0) throw Error('Invalid disk radius in the published cumulative frame rate figure.')
  const points = geometry.bins.map(bin => [bin.point!.x,bin.point!.y] as const)
  const disk = rgb(geometry.baseFill), profile = rgb(geometry.profileFill)
  const closure = recipe.wrapStyle ? wrapInk(recipe.wrapStyle, points) : null
  const xs = axis(w,xGain,xOffset,left,right), ys = axis(h,yGain,yOffset,top,bottom)
  const firstX = xs[0], firstY = ys[0], stride = xs[width - 1] - firstX + 1, rows = ys[height - 1] - firstY + 1
  if (firstX < 0 || firstY < 0 || firstX+stride > w || firstY+rows > h) throw Error('Published cumulative frame rate frame extends beyond the source image.')
  const native = new Uint8ClampedArray(stride * rows * 3)
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < stride; x++) {
      const px = x + firstX + .5 - originX, py = y + firstY + .5 - originY
      const base = transfer(recipe.diskMixing, radius - Math.hypot(px-cx,py-cy))
      const distance = distanceToPolygon(px,py,points)
      const fill = transfer(recipe.profileMixing, distance)
      const ink = closure?.(px,py,distance,fill)
      const i = (y * stride + x) * 3
      for (let c = 0; c < 3; c++) {
        const color = 255 + base * (disk[c] - 255)
        native[i+c] = ink?.haloBlue ? color + (c === 2 ? -ink.haloBlue : (255 - color) * ink.haloLight)
          : color + (ink?.mix ?? fill) * (profile[c] - color)
      }
    }
  }
  const rgba = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++) {
    const row = (ys[y]-firstY)*stride
    for (let x = 0; x < width; x++) {
      const i = (row+xs[x]-firstX)*3, j = (y*width+x)*4
      rgba[j] = native[i]; rgba[j+1] = native[i+1]; rgba[j+2] = native[i+2]; rgba[j+3] = 255
    }
  }
  return {rgba,width,height}
}

function polygonEdges(points: readonly Pair[], ink: readonly Ink[]) {
  const next = (i: number) => points[(i+1)%points.length]
  const area = points.reduce((sum,p,i) => sum + p[0]*next(i)[1] - p[1]*next(i)[0],0)
  return points.map(([x,y],i) => {
    const [a,b] = next(i), dx = a-x, dy = b-y
    const length = Math.hypot(dx,dy)
    if (length < 1e-6) throw Error('Adjacent measurement points in the absolute distribution diagram coincide.')
    const orientation = Math.sign(area)
    const u = -dy/length*orientation, v = dx/length*orientation
    return {u,v,c:u*x+v*y,ink:ink[i]}
  })
}

function insetPolygon(edges: ReturnType<typeof polygonEdges>): Pair[] {
  return edges.map(({u,v,c,ink},i) => {
    const prior = edges[(i+edges.length-1)%edges.length]
    const determinant = prior.u*v - prior.v*u
    if (Math.abs(determinant) < 1e-6) throw Error('Adjacent strokes in the absolute distribution diagram are parallel.')
    const first = prior.c+prior.ink[0], second = c+ink[0]
    return [(first*v-prior.v*second)/determinant,(prior.u*second-first*u)/determinant]
  })
}

function nearestEdge(x:number,y:number,points: readonly Pair[]) {
  let inside = false, minimum = Infinity, edge = 0
  for (let i=0; i<points.length; i++) {
    const [ax,ay] = points[i], [bx,by] = points[(i+1)%points.length]
    const vx=bx-ax, vy=by-ay, dx=x-ax, dy=y-ay
    const at=Math.max(0,Math.min(1,(dx*vx+dy*vy)/(vx*vx+vy*vy)))
    const squared=(dx-at*vx)**2+(dy-at*vy)**2
    if (squared<minimum) {
      minimum=squared
      edge=i
    }
    if ((ay>y)!==(by>y) && x<ax+(y-ay)*vx/vy) inside=!inside
  }
  return {distance:Math.sqrt(minimum)*(inside ? 1 : -1),edge}
}

function coverage(distance: number, width: number) {
  return Math.max(0,Math.min(1,.5+distance/width))
}

function renderAbsolute(data: FpsseerDistributionData, recipe: AbsolutePublication) {
  if (data.inputKind !== 'display-proxy' || data.display?.id !== recipe.sourceKey || data.options.mode !== 'absolute') {
    throw Error('Absolute frame rate diagram must match the identified source window.')
  }
  const geometry = fpsseerDistributionGeometry(data)
  const {observedBearingRadians: bearings, observedRelativeRadius: radii, ink, registeredRadii} = recipe.outline
  if (data.display.relativeRadii.length !== registeredRadii.length ||
      !data.display.relativeRadii.every((radius,index) => radius === registeredRadii[index])) {
    throw Error('Source fine outline must match registered radius.')
  }
  const [w,h]=recipe.nativeImageSize, [sx,sy]=recipe.nativeToPageScale, [tx,ty]=recipe.nativeToPageOffset
  const [ox,oy]=recipe.localOrigin, [left,top,right,bottom]=recipe.framePageBounds
  const width=right-left,height=bottom-top
  if (![w,h,ox,oy,left,top,right,bottom].every(Number.isSafeInteger) ||
      ![sx,sy,tx,ty].every(Number.isFinite) || sx<=2 || sy<=2 ||
      width<=0 || height<=0 || width*height>1_000_000 || geometry.frame[0]!==width || geometry.frame[1]!==height ||
      bearings.length<3 || bearings.length>60 || radii.length!==bearings.length || ink.length!==bearings.length ||
      !bearings.every(Number.isFinite) || !radii.every(r=>Number.isFinite(r)&&r>0&&r<=4) ||
      !ink.every(values=>values.length===3&&values.every(v=>Number.isFinite(v)&&v>0&&v<=8))) {
    throw Error('Invalid observations or sampling parameters for the absolute frame rate diagram.')
  }
  const context=recipe.annotationRule
  if (context && (!context.every(Number.isFinite) || context.length!==3 ||
      context[0]<0 || context[0]>=w || context[1]<0 || context[2]<=context[1] || context[2]>h)) {
    throw Error('Invalid source horizontal bar range in the absolute frame rate diagram.')
  }
  const [cx,cy]=geometry.layout.center, radius=geometry.outerRadius
  const outer = bearings.map((angle,i): Pair => [cx+radius*radii[i]*Math.sin(angle),cy-radius*radii[i]*Math.cos(angle)])
  const inner = insetPolygon(polygonEdges(outer,ink))
  const fillColor=rgb(geometry.profileFill), lineColor=rgb(recipe.outline.observedStroke)
  const xs=axis(w,sx,tx,left,right),ys=axis(h,sy,ty,top,bottom)
  const firstX=xs[0], firstY=ys[0], stride=xs[width-1]-firstX+1, rows=ys[height-1]-firstY+1
  if (firstX<0 || firstY<0 || firstX+stride>w || firstY+rows>h) throw Error('Published absolute frame rate frame extends beyond the source image.')
  const native = new Uint8ClampedArray(stride*rows*3)
  for (let y=0;y<rows;y++) {
    for (let x=0;x<stride;x++) {
      const px=x+firstX+.5-ox,py=y+firstY+.5-oy
      const rim=nearestEdge(px,py,outer), center=nearestEdge(px,py,inner)
      const support=coverage(rim.distance,ink[rim.edge][1])
      const fill=Math.min(support,coverage(center.distance,ink[center.edge][2]))
      const pubY=y+firstY+.5
      const annotation=context && pubY>=context[1] && pubY<context[2]
        ? Math.max(0,Math.min(1,x+firstX+1-context[0])) : 0
      const i=(y*stride+x)*3
      for (let c=0;c<3;c++) {
        native[i+c]=((1-support)*255+(support-fill)*lineColor[c]+fill*fillColor[c])*(1-annotation)
      }
    }
  }
  const rgba=new Uint8ClampedArray(width*height*4)
  for (let y=0;y<height;y++) {
    for (let x=0;x<width;x++) {
      const i=((ys[y]-firstY)*stride+xs[x]-firstX)*3,j=(y*width+x)*4
      rgba[j]=native[i];rgba[j+1]=native[i+1];rgba[j+2]=native[i+2];rgba[j+3]=255
    }
  }
  return {rgba,width,height}
}

export function renderFpsseerPublication(data: FpsseerDistributionData, recipe: FpsseerPublication) {
  return 'outline' in recipe ? renderAbsolute(data,recipe) : renderCumulative(data,recipe)
}

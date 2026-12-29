import {spatialFrequencyRadius, type spatialFrequencyGeometry, type SpatialFrequencyData} from './spatial-frequency.ts'

type Pair = readonly [number,number]
type Geometry = ReturnType<typeof spatialFrequencyGeometry>
type RGB = readonly [number,number,number]
type Role = 'outer'|'wave'|'inner'|'center'

export interface SpatialFrequencyPublicationSampling {
  gridOrigin: Pair
  gridStep: Pair
  gridSize: Pair
}

const roles: Role[]=['outer','wave','inner','center']
const subpixels=16
const total=subpixels*subpixels
const offsets=Array.from({length:subpixels},(_,index)=>(index+.5)/subpixels)
const validPair=(value: unknown): value is Pair => Array.isArray(value) && value.length===2 && value.every(Number.isFinite)
const frameValid=(v:Pair) => validPair(v) && v.every(n=>Number.isSafeInteger(n) && n>0) && v[0]*v[1]<=65_536
const color=(value:string): RGB => [1,3,5].map(i=>Number.parseInt(value.slice(i,i+2),16)) as [number,number,number]

function registration(data: SpatialFrequencyData, geometry: Geometry, sampling: SpatialFrequencyPublicationSampling) {
  const frame=data.frame
  if (data.inputKind!=='display-proxy' || data.record!==null || !frameValid(frame) || !sampling ||
      !validPair(sampling.gridOrigin) || !validPair(sampling.gridStep) || !frameValid(sampling.gridSize) ||
      sampling.gridSize.some(n=>n<2) || sampling.gridStep.some(n=>n<.5||n>2) ||
      geometry.viewBox.some((n,i)=>n!==[0,0,...frame][i])) {
    throw new Error('Invalid source sampling canvas for spatial frequency')
  }
  const [cols,rows]=sampling.gridSize
  const [gx,gy]=sampling.gridOrigin
  const [sx,sy]=sampling.gridStep
  if (gx+sx/2>.5 || gy+sy/2>.5 || gx+(cols-.5)*sx<frame[0]-.5 || gy+(rows-.5)*sy<frame[1]-.5) {
    throw new Error('Spatial frequency source sampling grid does not cover the fixed frame')
  }
  return {cols,rows,gx,gy,sx,sy}
}

function circleCoverage(x: number,y: number,dot: Geometry['dot']) {
  const dx=x-dot.cx,dy=y-dot.cy
  const near=(a: number)=>Math.max(0,a,-a-1)
  const distant=(a: number)=>Math.max(Math.abs(a),Math.abs(a+1))
  const radius=dot.r**2
  if (near(dx)**2+near(dy)**2>radius) return 0
  if (distant(dx)**2+distant(dy)**2<=radius) return 1
  let count=0
  for (const row of offsets) for (const col of offsets) {
    if ((dx+col)**2+(dy+row)**2<=radius) count++
  }
  return count/total
}

export function sampleSpatialFrequencyPublication(data: SpatialFrequencyData, geometry: Geometry, sampling: SpatialFrequencyPublicationSampling) {
  const {cols,rows,gx,gy,sx,sy}=registration(data,geometry,sampling)
  const [w,h]=data.frame
  const palette=[data.background,data.outerColor,data.waveColor,data.innerColor,data.centerColor].map(color)
  const native=new Uint8Array(cols*rows*3)
  const coverage=new Float32Array(cols*rows*4)
  const {outer,inner,dot,frequency}=geometry
  const phase=data.phase*Math.PI/180
  for (let y=0;y<rows;y++) for (let x=0;x<cols;x++) {
    const counts=[0,0,0,0]
    for (const iy of offsets) {
      const dy=gy+(y+iy)*sy-outer.cy
      for (const ix of offsets) {
        const dx=gx+(x+ix)*sx-outer.cx
        const radius=Math.hypot(dx,dy)
        if (radius>outer.r) counts[0]++
        else if (radius<=inner.r) counts[3]++
        else {
          const angle=Math.atan2(dx,-dy)-phase
          const wave=spatialFrequencyRadius(data,frequency,angle)
          counts[radius>wave?1:2]++
        }
      }
    }
    const index=y*cols+x
    for (let layer=0;layer<4;layer++) coverage[index*4+layer]=counts[layer]/total
    for (let channel=0;channel<3;channel++) {
      native[index*3+channel]=Math.round(counts.reduce((sum,count,i)=>sum+count*palette[i]![channel]!,0)/total)
    }
  }
  const rgb=new Uint8Array(w*h*3)
  const masks={outer:new Uint8Array(w*h),wave:new Uint8Array(w*h),inner:new Uint8Array(w*h),center:new Uint8Array(w*h)}
  const runs=new Map<string,string>()
  const background=palette[0]!
  const backgroundFill=`rgb(${background.join(', ')})`
  function append(fill:string,from:number,to:number,y:number) {
    if (from===to || fill===backgroundFill) return
    const width=to-from
    runs.set(fill,(runs.get(fill)??'')+`M${from} ${y}h${width}v1h-${width}z`)
  }
  for (let y=0;y<h;y++) {
    const my=(y+.5-gy)/sy-.5, row=Math.min(rows-2,Math.floor(my)), v=my-row
    let previous=backgroundFill, start=0
    for (let x=0;x<w;x++) {
      const mx=(x+.5-gx)/sx-.5, col=Math.min(cols-2,Math.floor(mx)),u=mx-col
      const index=row*cols+col
      const base=(samples: Uint8Array|Float32Array,stride: number,channel: number) => {
        const idx=index*stride+channel, next=idx+cols*stride
        const top=samples[idx]!*(1-u)+samples[idx+stride]!*u
        const bottom=samples[next]!*(1-u)+samples[next+stride]!*u
        return top*(1-v)+bottom*v
      }
      const marker=circleCoverage(x,y,dot)
      const pixel=y*w+x
      for (let i=0;i<3;i++) masks[roles[i]!][pixel]=base(coverage,4,i+1)*(1-marker)>.5?1:0
      masks.center[pixel]=marker>.5?1:0
      const ink=palette[4]!.map((channel,j)=>Math.round(Math.round(base(native,3,j))*(1-marker)+channel*marker))
      rgb.set(ink,pixel*3)
      const fill=`rgb(${ink.join(', ')})`
      if (fill!==previous) {
        append(previous,start,x,y)
        previous=fill
        start=x
      }
    }
    append(previous,start,w,y)
  }
  return {frame:data.frame,rgb,roles:masks,paths:Array.from(runs,([fill,path])=>({fill,path}))}
}

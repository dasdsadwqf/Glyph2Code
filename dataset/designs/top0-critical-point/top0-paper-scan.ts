import { interpolate } from '../_shared/publication-jpeg-sampling.ts'

type Point = readonly [number,number]
type Box = readonly [number,number,number,number]
type Segment = readonly [number,number,number,number,number]
type Triangle = readonly [number,number,number,number,number,number]
type Shape = {role:'axis'|'plane-border';index:number;params:Segment} |
  {role:'head';axis:number;index:number;params:Triangle}

export interface Top0PublicationProfile {
  nativeSize: Point
  pageImageBounds: Box
  fixedCrop: Box
  shapes: Shape[]
}

type Layers = { axes:boolean; arrows:boolean; plane:boolean }
const intList=(x:unknown,len:number):x is number[] =>
  Array.isArray(x) && x.length === len && x.every(Number.isSafeInteger)

function segmentPolygon([x0,y0,x1,y1,w]:Segment):Point[] {
  const n=Math.hypot(x1-x0,y1-y0)
  if (!n || w<=0) throw new RangeError('Published axis stroke length and width must be positive')
  const ux=(x1-x0)/n,uy=(y1-y0)/n
  const l=x0-ux*w*.15,r=x1+ux*w*.15,t=y0-uy*w*.15,b=y1+uy*w*.15
  const tx=-uy*w/2,ty=ux*w/2
  return [[l-tx,t-ty],[r-tx,b-ty],[r+tx,b+ty],[l+tx,t+ty]]
}

function toPolygon(s:Shape):Point[] {
  if (s.role==='head') {
    const [x0,y0,x1,y1,x2,y2]=s.params
    return [[x0,y0],[x1,y1],[x2,y2]]
  }
  return segmentPolygon(s.params)
}

function bounds(poly:Point[]) {
  return [
    Math.min(...poly.map(p=>p[0])),Math.min(...poly.map(p=>p[1])),
    Math.max(...poly.map(p=>p[0])),Math.max(...poly.map(p=>p[1])),
  ] as const
}

function contains(p:Point,polygon:Point[]) {
  let sense=0
  for (let i=0;i<polygon.length;++i) {
    const a=polygon[i]!,b=polygon[(i+1)%polygon.length]!
    const cross=(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
    if (!cross || (sense && Math.sign(cross)!==sense)) return false
    sense=Math.sign(cross)
  }
  return true
}

export function rasterizeTop0Publication(profile:Top0PublicationProfile,frame:Point,layers:Layers) {
  if (!profile || !intList(frame,2) || !frame.every(n=>0<n&&n<=512) ||
      !intList(profile.nativeSize,2) || !profile.nativeSize.every(n=>0<n&&n<=4096) ||
      !intList(profile.pageImageBounds,4) || !intList(profile.fixedCrop,4) ||
      !Array.isArray(profile.shapes) || profile.shapes.length < 3 || profile.shapes.length > 13 ||
      !profile.shapes.every(s=>s&&['axis','head','plane-border'].includes(s.role)&&Array.isArray(s.params)&&
        s.params.length===(s.role==='head'?6:5)&&s.params.every(x=>Number.isFinite(x)&&Math.abs(x)<=1024)))
    throw new RangeError('Invalid TOP0 source scan parameters')
  const [width,height]=frame
  const [px,py,pr,pb]=profile.pageImageBounds
  const [left,top,right,bottom]=profile.fixedCrop
  if (left<px||top<py||right>pr||bottom>pb||right-left!==width||bottom-top!==height)
    throw new RangeError('TOP0 fixed scan frame and canvas mismatch')
  const [nativeWidth,nativeHeight]=profile.nativeSize
  const sx=(pr-px)/nativeWidth,sy=(pb-py)/nativeHeight
  if (sx<.3||sy<.3||!Number.isFinite(sx+sy)) throw new RangeError('Invalid TOP0 source scan scale')
  const originX=Math.floor((left-px)/sx)-3,originY=Math.floor((top-py)/sy)-3
  const tileWidth=Math.ceil((right-px)/sx)-originX+3
  const tileHeight=Math.ceil((bottom-py)/sy)-originY+3
  const tile=new Float64Array(tileWidth*tileHeight).fill(255)
  for (const element of profile.shapes) {
    const visible=element.role==='axis'?layers.axes:element.role==='head'?layers.arrows:layers.plane
    if (!visible) continue
    const polygon=toPolygon(element)
    const [l,t,r,b]=bounds(polygon)
    const x0=Math.max(0,Math.floor((l+left-px)/sx-originX))
    const y0=Math.max(0,Math.floor((t+top-py)/sy-originY))
    const x1=Math.min(tileWidth,Math.ceil((r+left-px)/sx-originX))
    const y1=Math.min(tileHeight,Math.ceil((b+top-py)/sy-originY))
    for (let i=y0;i<y1;++i) {
      for (let j=x0;j<x1;++j) {
        const x=(originX+j+.5)*sx+px-left
        const y=(originY+i+.5)*sy+py-top
        if (contains([x,y],polygon)) tile[i*tileWidth+j]=0
      }
    }
  }
  const bytes=new Uint8ClampedArray(width*height*4)
  for (let y=0;y<height;++y) {
    const v=(y+.5+top-py)/sy-originY-.5
    for (let x=0;x<width;++x) {
      const u=(x+.5+left-px)/sx-originX-.5
      const gray=Math.round(interpolate(tile,tileWidth,tileHeight,u,v))
      bytes.set([gray,gray,gray,255],(y*width+x)*4)
    }
  }
  return {width,height,bytes}
}

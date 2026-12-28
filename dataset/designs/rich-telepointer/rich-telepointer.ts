import { polar } from '../_shared/smartadp.ts'

type Point = readonly [number, number]
type Box = readonly [number, number, number, number]
type RGB = readonly [number, number, number]
type Tool = 'pen' | 'brush' | 'eraser'
type SourceRole = {boundsPx: Box; rgb: RGB}

export interface RichTelepointerRecord {
  name: string | null
  age: number | null
  activityScale: number | null
  brushRgb: RGB | null
  userRgb: RGB | null
  indicatorRgb: RGB | null
  tool: Tool | null
  clicked: boolean | null
  communicating: boolean | null
  strokeSize: number | null
}

export interface RichTelepointerLayout {
  frame: Point
  anchor: Point
  pointerSize: Point
}

interface RichTelepointerDisplay {
  name: string
  age: number
  clickVisible: boolean
  communicatingVisible: boolean
  pointerExtent: Box
  activityPixelExtent: Point
  brushTipRgb: RGB
  userBodyRgb: RGB
  categoryIndicatorRgb: RGB
  toolIdentity: null
  roles: Readonly<Record<string, SourceRole>>
}

export type RichTelepointerInput =
  | {inputKind:'display-proxy';sourceKey:string;layout:{frame:Point;nativeToViewport:readonly number[]};
     publishedRecord:{name:string;age:number};display:RichTelepointerDisplay}
  | {inputKind:'record';layout:RichTelepointerLayout;record:RichTelepointerRecord|null}

interface Shape {
  role: string
  d: string
  fill: string
  stroke?: string
  width?: number
}

interface Label {
  role: 'age'|'name'
  text: string
  bounds: Box
  fill: string
}

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const validPair = (v: Point) => Array.isArray(v) && v.length===2 && v.every(finite)
const tools = new Set(['pen','brush','eraser'])
const dark = '#171717'
const pink = '#e4978d'
const blue = '#2532e6'
const cyan = '#00d5be'

function rgb(c: RGB | null, unknown = '#8c8c8c') {
  if (c===null) return unknown
  if (!Array.isArray(c) || c.length!==3 || c.some(v=>!Number.isInteger(v)||v<0||v>255)) throw new Error('Invalid telepointer RGB')
  return `rgb(${c.join(',')})`
}

function bounds(b: Box) {
  if (!Array.isArray(b)||b.length!==4||!b.every(finite)||b[2]<=b[0]||b[3]<=b[1]) {
    throw new Error('Invalid telepointer measured bounds')
  }
  return b
}

const pathAt = ([l,t,r,b]: Box) => (x:number,y:number) => `${l+(r-l)*x} ${t+(b-t)*y}`
const rect = (b: Box) => {
  const p=pathAt(b)
  return `M ${p(0,0)} L ${p(1,0)} L ${p(1,1)} L ${p(0,1)} Z`
}

function ellipse([l,t,r,b]: Box) {
  const x=(l+r)/2, y=(t+b)/2, rx=(r-l)/2, ry=(b-t)/2
  return `M ${l} ${y} A ${rx} ${ry} 0 1 0 ${r} ${y} A ${rx} ${ry} 0 1 0 ${l} ${y} Z`
}

function pointer(extent: Box, tip: string, body: string): Shape[] {
  const p=pathAt(extent)
  const width=(extent[2]-extent[0])*.061
  return [
    {role:'arrow',d:`M ${p(.025,.01)} L ${p(.97,.65)} L ${p(.60,.64)} L ${p(.80,.93)}
      Q ${p(.74,1)} ${p(.63,.99)} L ${p(.43,.70)} L ${p(.04,.83)} Z`,fill:body,stroke:dark,width},
    {role:'brush',d:`M ${p(.035,.029)} L ${p(.67,.446)} L ${p(.049,.576)} Z`,fill:tip},
  ]
}

function waves(extent: Box, color: string): Shape[] {
  const [x,y,r,b]=extent,w=r-x,h=b-y
  const cx=x+w*.15,cy=y+h*.10
  return [.53,.69].map(frac=>{
    const n=Math.max(w,h)*frac, a=polar(cx,cy,n,145),c=polar(cx,cy,n,430)
    return {role:'communication',d:`M ${a.x} ${a.y} A ${n} ${n} 0 1 1 ${c.x} ${c.y}`,
      fill:'none',stroke:color,width:w*.040}
  })
}

function toolShape(extent: Box, tool: Tool|'observed', topColor:string, bottomColor:string):Shape[] {
  const p=pathAt(extent), width=(extent[2]-extent[0])*.12
  if (tool==='brush') return [{role:'tool:brush',d:`M ${p(.54,.02)} L ${p(.70,.55)} L ${p(.88,.85)}
    Q ${p(.45,1.02)} ${p(.07,.82)} L ${p(.33,.53)} Z`,fill:topColor,stroke:dark,width}]
  if (tool==='eraser') return [{role:'tool:eraser',d:`M ${p(.2,.05)} L ${p(.89,.18)} L ${p(.74,.94)}
    L ${p(.06,.81)} Z`,fill:topColor,stroke:dark,width}]
  const [l,t,r,b]=extent, mid=t+(b-t)*.39
  return [
    {role:`tool:${tool}`,d:`M ${p(.12,.02)} L ${p(.88,.02)} Q ${p(.96,.02)} ${p(.96,.10)}
      L ${p(.96,.81)} L ${p(.50,.99)} L ${p(.06,.81)} L ${p(.06,.09)}
      Q ${p(.06,.02)} ${p(.12,.02)} Z`,fill:'#eee',stroke:dark,width},
    {role:'tool-top',d:rect([l+width,t+width,r-width,mid]),fill:topColor},
    {role:'tool-bottom',d:rect([l+width,mid+width*.43,r-width,t+(b-t)*.77]),fill:bottomColor},
  ]
}

function validPrint(name:string|null, age:number|null) {
  if(name!==null&&(typeof name!=='string'||!name.trim())) throw new Error('Invalid user name')
  if(age!==null&&(!Number.isSafeInteger(age)||age<0)) throw new Error('Invalid age')
}

function sourceGeometry(data:Extract<RichTelepointerInput,{inputKind:'display-proxy'}>) {
  const d=data.display
  const {name,age}=d
  validPrint(name,age)
  if(!data.sourceKey||!data.publishedRecord||data.publishedRecord.name!==name||data.publishedRecord.age!==age||
     d.toolIdentity!==null||!validPair(d.activityPixelExtent)||d.activityPixelExtent.some(v=>v<=0)||
     typeof d.clickVisible!=='boolean'||typeof d.communicatingVisible!=='boolean') throw new Error('Invalid telepointer source')
  const location=(role:string)=>bounds(d.roles[role]!.boundsPx)
  const fill=(role:string)=>rgb(d.roles[role]!.rgb)
  const e=bounds(d.pointerExtent)
  const shapes:Shape[] = [
    ...(d.communicatingVisible ? waves(e,fill('communicationArcSupport')) : []),
    ...pointer(e,rgb(d.brushTipRgb),rgb(d.userBodyRgb)),
    ...toolShape(location('toolOutline'),'observed',fill('toolPinkRegion'),fill('toolBlueRegion')),
    {role:'indicator',d:ellipse(location('categoryMarkerColorOnly')),fill:rgb(d.categoryIndicatorRgb)},
  ]
  if(d.clickVisible) shapes.push({role:'click',d:ellipse(location('clickMark')),fill:fill('clickMark')})
  if(d.roles.strokeSwatch) shapes.push({role:'stroke-size',d:rect(location('strokeSwatch')),fill:fill('strokeSwatch')})
  const labels:Label[]=[
    {role:'age',text:String(age),bounds:location('ageText'),fill:fill('ageText')},
    {role:'name',text:name,bounds:location('nameText'),fill:fill('nameText')},
  ]
  return {shapes,labels,name,age,renderedActivitySize:[e[2]-e[0],e[3]-e[1]] as Point,
    publishedActivityValue:null,toolIdentity:null,state:'display'}
}

function rawGeometry({layout,record}:Extract<RichTelepointerInput,{inputKind:'record'}>) {
  const {anchor,pointerSize}=layout
  if(!validPair(anchor)||!validPair(pointerSize)||pointerSize.some(v=>v<=0)) throw new Error('Invalid pointer layout')
  const shapes:Shape[]=[], labels:Label[]=[]
  if(record===null) return {shapes,labels,name:null,age:null,renderedActivitySize:null,toolIdentity:null,state:'unknown'}
  const {name,age,activityScale,brushRgb,userRgb,indicatorRgb,tool,clicked,communicating,strokeSize}=record
  validPrint(name,age)
  if(tool!==null&&!tools.has(tool)) throw new Error('Invalid tool')
  if([activityScale,strokeSize].some(v=>v!==null&&(!finite(v)||v<0))) throw new Error('Invalid activity or stroke size')
  if([clicked,communicating].some(v=>v!==null&&typeof v!=='boolean')) throw new Error('Invalid pointer status')
  const [x,y]=anchor,[w,h]=pointerSize
  const renderedActivitySize:Point|null=activityScale===null?null:[w*activityScale,h*activityScale]
  const tip=rgb(brushRgb),body=rgb(userRgb)
  if(renderedActivitySize&&renderedActivitySize[0]>0){
    const [a,b]=renderedActivitySize
    const e=bounds([x,y,x+a,y+b])
    if(communicating) shapes.push(...waves(e,'#e73a45'))
    shapes.push(...pointer(e,tip,body))
    if(clicked) shapes.push({role:'click',d:ellipse([x-a*.17,y-b*.17,x+a*.25,y+b*.15]),fill:'#edb62e'})
  }
  if(tool) shapes.push(...toolShape([x-w*.44,y+h*.63,x-w*.09,y+h*1.10],tool,pink,blue))
  if(strokeSize) shapes.push({role:'stroke-size',d:rect([x,y+1.40*h,x+strokeSize,y+1.48*h]),fill:brushRgb?tip:cyan})
  if(age!==null) labels.push({role:'age',text:String(age),bounds:[x+1.14*w,y+.52*h,x+(1.22+w*.022)*w,y+.81*h],fill:blue})
  if(name!==null) labels.push({role:'name',text:name,bounds:[x+1.14*w,y+.84*h,
    x+1.14*w+Math.max(.7*w,name.length*.30*w),y+1.17*h],fill:dark})
  if(indicatorRgb) shapes.push({role:'indicator',d:ellipse([x+2.3*w,y+.56*h,x+2.55*w,y+.76*h]),fill:rgb(indicatorRgb)})
  return {shapes,labels,name,age,renderedActivitySize,toolIdentity:tool,
    state:[name,age,activityScale,brushRgb,userRgb,indicatorRgb,tool,clicked,communicating,strokeSize].some(v=>v===null)?'partial':'ready'}
}

export function richTelepointerGeometry(data:RichTelepointerInput) {
  if(!data||!['record','display-proxy'].includes(data.inputKind)||
     !validPair(data.layout.frame)||data.layout.frame.some(v=>v<=0)) throw new Error('Invalid Rich Telepointer frame')
  return {
    ...(data.inputKind==='display-proxy'?sourceGeometry(data):rawGeometry(data)),
    inputKind:data.inputKind,frame:data.layout.frame,
    sourceKey:data.inputKind==='display-proxy'?data.sourceKey:undefined,
  }
}

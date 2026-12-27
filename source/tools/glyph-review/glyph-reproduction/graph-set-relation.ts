type Pair=readonly [number,number]
type Box=readonly [number,number,number,number]
type Affine=readonly [number,number,number,number,number,number]
type Mode='scatter'|'histogram'|'area'
type Neighbor={nodeId:string|null;distance:number|null;items:readonly string[]|null}
type DotStyle={radius:number;fill:string;fillOpacity:number;rimFill:string;rimWidth:number;rimOpacity:number}
type Overlay={bounds:Box;fill:string;stroke?:string;strokeWidth?:number}
type Arrow={points:readonly Pair[];fill:string}
type Label={text:'distance'|'overlap';at:Pair;angle:0|90;size:number;advance:number;color:string}
type HistogramBand={column:number;level:number;bounds:Box;fill:string}
type AreaBand={level:number;baseline:number;x:readonly number[];top:readonly number[];fill:string}
type ObservedDisplay={guides?:readonly Overlay[];arrows?:readonly Arrow[];legend?:readonly Overlay[];labels?:readonly Label[]}&(
  {kind:'scatter';centers:readonly Pair[];style:DotStyle}|
  {kind:'histogram';bands:readonly HistogramBand[]}|
  {kind:'area';bands:readonly AreaBand[]}
)

export type GraphSetRelationInput={
  inputKind:'record';record:{egoId:string|null;focalItems:readonly string[]|null;neighbors:readonly Neighbor[]};
  layout:{frame:Pair;mode:Mode;overlapCuts:readonly [number,number,number]};
}|{
  inputKind:'display-proxy';sourceKey:string;record:{egoId:null;focalItems:null;neighbors:null};
  layout:{frame:Pair;mode:Mode;nativeToViewport:Affine};display:ObservedDisplay;
}

const identity:Affine=[1,0,0,1,0,0]
const palette=['#f4f5f5','#bcbec0','#939598','#6d6f71']
const dotStyle:DotStyle={radius:3.2,fill:'#929292',fillOpacity:.65,rimFill:'#777777',rimWidth:.4,rimOpacity:.7}
const positive=(n:number)=>Number.isFinite(n)&&n>0
const color=(s:string)=>/^#[0-9a-f]{6}$/i.test(s)
const pair=(p:Pair)=>p.length===2&&p.every(Number.isFinite)
const box=(b:Box)=>b.length===4&&b.every(Number.isFinite)&&positive(b[2])&&positive(b[3])

function recordGeometry(input:Extract<GraphSetRelationInput,{inputKind:'record'}>) {
  const {frame,mode,overlapCuts}=input.layout
  const [a,b,c]=overlapCuts
  if (overlapCuts.length!==3||!(0<a&&a<b&&b<c&&c<1)) throw new Error('Overlap cuts must increase inside (0,1)')
  const {focalItems,neighbors}=input.record
  const own=new Set(focalItems)
  const observations=[]
  for (const n of neighbors) {
    if (n.distance!==null&&(!Number.isSafeInteger(n.distance)||n.distance<1)) throw new Error('Invalid shortest graph distance')
    if (n.distance===null||n.items===null||own.size===0) continue
    const overlap=[...new Set(n.items)].filter(item=>own.has(item)).length/own.size
    observations.push({distance:n.distance,overlap})
  }
  const distances=[...new Set(observations.map(o=>o.distance))].sort((x,y)=>x-y)
  const counts=new Map(distances.map(x=>[x,[0,0,0,0]]))
  for (const o of observations) {
    const level=overlapCuts.filter(cut=>o.overlap>=cut).length
    const row=counts.get(o.distance)!
    row[level]=(row[level]??0)+1
  }
  const fractions=distances.map(x=>{
    const row=counts.get(x)!
    const total=row.reduce((sum,n)=>sum+n,0)
    return row.map(n=>n/total)
  })
  const left=frame[0]*.09, baseline=frame[1]*.90, height=frame[1]*.80
  const width=frame[0]*.82
  const step=width/(distances.at(-1)??1)
  const xs=distances.map(distance=>left+(distance-.5)*step)
  const histogram:HistogramBand[]=[]
  const area:AreaBand[]=[]
  if (mode==='histogram') fractions.forEach((row,column)=>{
    let y=baseline
    for(let level=palette.length-1;level>=0;level--){
      const h=(row[level]??0)*height
      if(h>0) histogram.push({column,level,bounds:[xs[column]!-step/2,y-h,step,h],fill:palette[level]!})
      y-=h
    }
  })
  if (mode==='area'&&xs.length) palette.forEach((fill,level)=>{
    if(!fractions.some(r=>r[level])) return
    const top=fractions.map(row=>baseline-row.slice(level).reduce((sum,n)=>sum+n,0)*height)
    if(xs.length>1) area.push({level,x:xs,top,baseline,fill})
    else area.push({level,x:[xs[0]!-step/2,xs[0]!+step/2],top:[top[0]!,top[0]!],baseline,fill})
  })
  const dots=mode==='scatter'?observations.map(o=>({center:[left+(o.distance-.5)*step,baseline-o.overlap*height] as Pair})):[]
  return {dots,histogram,area,style:dotStyle,observations,fractions,guides:[],arrows:[],legend:[],labels:[]}
}

function sourceGeometry(input:Extract<GraphSetRelationInput,{inputKind:'display-proxy'}>) {
  const {display,record,layout}=input
  if (!input.sourceKey||record.egoId!==null||record.focalItems!==null||record.neighbors!==null||display.kind!==layout.mode) {
    throw new Error('Source plans preserve observed marks with the original graph and sets unknown')
  }
  const t=layout.nativeToViewport
  if(t.length!==6||!t.every(Number.isFinite)||t[0]*t[3]===t[1]*t[2]) throw new Error('Invalid graph source transform')
  const guides=display.guides??[],arrows=display.arrows??[],legend=display.legend??[],labels=display.labels??[]
  if([...guides,...legend].some(v=>!box(v.bounds)||!color(v.fill)||
      (v.strokeWidth!==undefined&&(!v.stroke||!color(v.stroke)||!positive(v.strokeWidth))))) throw new Error('Invalid graph decoration')
  if(arrows.some(v=>v.points.length<3||!v.points.every(pair)||!color(v.fill))) throw new Error('Invalid graph arrow')
  if(labels.some(v=>!['distance','overlap'].includes(v.text)||!pair(v.at)||![0,90].includes(v.angle)||
      !positive(v.size)||!positive(v.advance)||!color(v.color))) throw new Error('Invalid graph label')
  const style=display.kind==='scatter'?display.style:dotStyle
  if(display.kind==='scatter'&&(!display.centers.every(pair)||!positive(style.radius)||!positive(style.rimWidth)||
      !color(style.fill)||!color(style.rimFill)||[style.fillOpacity,style.rimOpacity].some(a=>!(a>0&&a<=1)))) {
    throw new Error('Invalid source dots')
  }
  const dots=display.kind==='scatter'?display.centers.map(center=>({center})):[]
  const histogram=display.kind==='histogram'?display.bands:[]
  const area=display.kind==='area'?display.bands:[]
  if(histogram.some(b=>!box(b.bounds)||!color(b.fill))) throw new Error('Invalid source histogram band')
  if(area.some(b=>b.x.length<2||b.top.length!==b.x.length||!b.x.every(Number.isFinite)||
      !b.top.every(y=>Number.isFinite(y)&&y<=b.baseline)||!color(b.fill))) throw new Error('Invalid source area band')
  return {dots,histogram,area,style,observations:null,fractions:null,guides,arrows,legend,labels}
}

export function graphSetRelationGeometry(input:GraphSetRelationInput) {
  const {frame,mode}=input.layout
  if(!pair(frame)||!frame.every(positive)||!['scatter','histogram','area'].includes(mode)) throw new Error('Invalid graph set glyph layout')
  const isSource=input.inputKind==='display-proxy'
  const g=isSource?sourceGeometry(input):recordGeometry(input)
  return {...g,frame,mode,inputKind:input.inputKind,sourceKey:isSource?input.sourceKey:undefined,
          transform:isSource?input.layout.nativeToViewport:identity,
          area:g.area.map(b=>{const last=b.x.at(-1);return {...b,points:[`${b.x[0]},${b.baseline}`,
            ...b.x.map((x,i)=>`${x},${b.top[i]}`),`${last},${b.baseline}`].join(' ')}})}
}

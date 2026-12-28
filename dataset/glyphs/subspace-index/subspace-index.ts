import {onSetPixelLayerGeometry} from '../_shared/onset-pixel-layers.ts'

type Pair=readonly [number,number]
type Box=readonly [number,number,number,number]
type PaintRect={bounds:Box;fill:string}
type MarkerCluster={center:Pair;radii:Pair;fill:string}
type Layout={frame:Pair;columns:readonly Pair[];row:Pair}
type IndexRecord={dimensionCount:number;includedIndices:readonly number[]}
type SourcePaint={selectedFill:string;selectedInsets?:readonly Pair[];grid:readonly PaintRect[];
  seam:readonly PaintRect[];markerClusters:readonly MarkerCluster[]}

export type SubspaceIndexInput={inputKind:'record';record:IndexRecord;layout:Layout}|{
  inputKind:'display-proxy';record:IndexRecord;layout:Layout;sourceKey:string;display:SourcePaint;
}

const hex=(v:string)=>/^#[0-9a-f]{6}$/i.test(v)
const pair=(v:Pair)=>v.length===2&&v.every(Number.isFinite)
const shape=(r:PaintRect)=>r.bounds.length===4&&r.bounds.every(Number.isFinite)&&r.bounds[2]>0&&r.bounds[3]>0&&hex(r.fill)

export function subspaceIndexGeometry(input:SubspaceIndexInput) {
  const {record,layout}=input
  const {dimensionCount,includedIndices}=record
  if (!Number.isSafeInteger(dimensionCount)||dimensionCount<=0||dimensionCount!==layout.columns.length||
      new Set(includedIndices).size!==includedIndices.length||
      includedIndices.some(i=>!Number.isSafeInteger(i)||i<0||i>=dimensionCount)) throw new Error('Invalid dimension index record')
  const included=new Set(includedIndices)
  const members=Array.from({length:dimensionCount},(_,i)=>included.has(i))
  const grid=onSetPixelLayerGeometry({inputKind:'record',layout:{...layout,rows:[layout.row]},
    record:{operation:'set',operands:[{label:'subspace',cells:[members]}]}})
  const isSource=input.inputKind==='display-proxy'
  const paint=isSource?input.display:null
  if(isSource&&(!input.sourceKey||!paint||!hex(paint.selectedFill)||
      !paint.grid.every(shape)||!paint.seam.every(shape)||
      !paint.markerClusters.every(m=>pair(m.center)&&pair(m.radii)&&m.radii.every(r=>r>0)&&hex(m.fill)))) {
    throw new Error('Invalid original subspace paint')
  }
  const insets=paint?.selectedInsets
  if(insets&&(insets.length!==dimensionCount||insets.some((inset,i)=>{
    const [left,right]=layout.columns[i]!
    return !pair(inset)||inset.some(p=>p<0)||inset[0]+inset[1]>=right-left
  }))) throw new Error('Invalid original dimension inset')
  return {
    frame:grid.frame,count:grid.presentCount,selectedFill:paint?.selectedFill??'#bfbfbf',
    cells:grid.cells.map(c=>{
      const [left,right]=insets?.[c.column]??[0,0]
      return {index:c.column,present:c.present,bounds:[c.x,c.y,c.width,c.height] as Box,
              paintBounds:[c.x+left,c.y,c.width-left-right,c.height] as Box}
    }),
    grid:paint?.grid??[],seam:paint?.seam??[],markerClusters:paint?.markerClusters??[],
    inputKind:input.inputKind,sourceKey:isSource?input.sourceKey:undefined,
  }
}

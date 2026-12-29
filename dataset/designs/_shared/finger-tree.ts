export type BranchTree=number|{axis:'x'|'y';first:BranchTree;second:BranchTree};
export interface FingerRectData{mode:'rect';frame:[number,number];center:[number,number];tree:BranchTree|null;weights:number[];area:number;aspect:number;leafIds:string[];selected:string[];leafShades?:(number|null)[];strokeWidth:number;fill:string;stroke:string;selectedFill:string;selectedStroke:string;selectedStrokeWidth?:number;reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:any}
const finite=(...a:number[])=>{if(a.some(v=>typeof v!=='number'||!Number.isFinite(v)))throw Error('Supply finite values. Blanks are not zeros');};
function validateTree(tree:BranchTree|null,count:number){
 if(count===0){if(tree!==null)throw Error('Use null for an empty branch tree');return;}
 const seen=new Set<object>(),leaves=new Set<number>(),stack:unknown[]=[tree];while(stack.length){const item=stack.pop();if(typeof item==='number'){if(!Number.isSafeInteger(item)||item<0||item>=count||leaves.has(item))throw Error('Leaf indices must be unique and match branch count');leaves.add(item);}else{if(!item||typeof item!=='object'||seen.has(item))throw Error('Invalid tree node or cycle detected');seen.add(item);const n=item as {axis:string;first:unknown;second:unknown};if(!['x','y'].includes(n.axis))throw Error('Split axis must be x or y');stack.push(n.second,n.first);}}
 if(leaves.size!==count)throw Error('The tree must cover each branch exactly once');
}
export function fingerRectFromCounts(tree:BranchTree|null,branchCounts:number[],wholeCount:number,areaPerPoint:number){
 if(!Array.isArray(branchCounts)||branchCounts.some(n=>!Number.isSafeInteger(n)||n<0)||!Number.isSafeInteger(wholeCount)||wholeCount<0)throw Error('Key point count must be a nonnegative safe integer');finite(areaPerPoint);if(areaPerPoint<=0)throw Error('Common area scale must be positive');validateTree(tree,branchCounts.length);
 const total=branchCounts.reduce((s,n)=>s+BigInt(n),0n),largest=branchCounts.reduce((s,n)=>Math.max(s,n),0);if(wholeCount<largest||BigInt(wholeCount)>total)throw Error('Total finger count must fit the branch union bounds. Do not double-count shared key points');const area=wholeCount*areaPerPoint;finite(area);return{tree,weights:[...branchCounts],area};
}
export function fingerRectGeometry(d:FingerRectData){
 if(!d||d.mode!=='rect'||!Array.isArray(d.frame)||d.frame.length!==2||!Array.isArray(d.center)||d.center.length!==2||!Array.isArray(d.weights)||!Array.isArray(d.leafIds)||!Array.isArray(d.selected))throw Error('Invalid treemap input');finite(...d.frame,...d.center,...d.weights,d.area,d.aspect,d.strokeWidth,d.selectedStrokeWidth??0);if(d.frame.some(n=>n<=0)||d.weights.some(n=>n<0)||d.area<0||d.aspect<=0||d.strokeWidth<=0||(d.selectedStrokeWidth??0)<0)throw Error('Invalid frame, scale or nonnegative weight');validateTree(d.tree,d.weights.length);
 if(d.leafIds.length!==d.weights.length||new Set(d.leafIds).size!==d.leafIds.length||d.leafIds.some(s=>typeof s!=='string'||!s.trim())||new Set(d.selected).size!==d.selected.length||d.selected.some(id=>!d.leafIds.includes(id)))throw Error('Branch IDs must be unique and selection must reference existing branches');for(const color of[d.fill,d.stroke,d.selectedFill,d.selectedStroke])if(typeof color!=='string'||!/^#[0-9a-f]{6}$/i.test(color))throw Error('Style colors must be six-digit hex values');if(d.leafShades){if(d.leafShades.length!==d.weights.length)throw Error('Grayscale styles must correspond to individual leaves. Use null for unknown');for(const v of d.leafShades)if(v!==null){finite(v);if(v<0||v>1)throw Error('Display grayscale must lie in 0–1');}}const sum=d.weights.reduce((s,w)=>s+w,0);finite(sum);if(d.area>0&&sum===0)throw Error('Positive area requires at least one valid branch weight');
 const layout=d.tree===null?{frame:{x:0,y:0,width:0,height:0},cells:[],dividers:[]}:fingerTreeLayout({...d,tree:d.tree});finite(...Object.values(layout.frame));for(const cell of layout.cells)finite(cell.x,cell.y,cell.width,cell.height);
 const leafFills=d.leafShades?.map(v=>{if(v===null)return d.fill;const c=Math.round(v*255).toString(16).padStart(2,'0');return'#'+c+c+c;});
 return{viewBox:`0 0 ${d.frame.join(' ')}`,layout,leafFills,selectedIndices:d.selected.map(id=>d.leafIds.indexOf(id)),extent:Math.max(d.frame[0],d.frame[1],layout.frame.width+d.strokeWidth*2,layout.frame.height+d.strokeWidth*2)};
}
type Rect = { x: number; y: number; width: number; height: number };

/** Shared legacy partition: deliberately retains its previous clamping and equal-zero fallback. */
export function fingerTreeLayout(data:{tree:BranchTree;weights:readonly number[];area:number;aspect:number}){
function weight(branch: BranchTree): number {
  if (typeof branch !== 'number') return weight(branch.first) + weight(branch.second);
  const value = data.weights[branch];
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}


  const cells: (Rect & { branch: number })[] = [];
  const dividers: { x1: number; y1: number; x2: number; y2: number }[] = [];
  const area = Number.isFinite(data.area) ? Math.max(0, data.area) : 0;
  const aspect = Number.isFinite(data.aspect) && data.aspect > 0 ? data.aspect : 1;
  const width = Math.sqrt(area * aspect);
  const height = Math.sqrt(area / aspect);
  const frame = { x: -width/2, y: -height/2, width, height };
  function split(branch: BranchTree, box: Rect) {
    if (typeof branch === 'number') {
      if (box.width > 0 && box.height > 0) cells.push({ ...box, branch });
      return;
    }
    const first = weight(branch.first);
    const second = weight(branch.second);
    const fraction = first + second > 0 ? first / (first + second) : .5;
    if (branch.axis === 'x') {
      const span = box.width*fraction;
      dividers.push({x1: box.x+span, x2: box.x+span, y1: box.y, y2: box.y+box.height});
      split(branch.first, {...box, width: span});
      split(branch.second, {...box, x: box.x+span, width: box.width-span});
    } else {
      const span = box.height*fraction;
      dividers.push({x1: box.x, x2: box.x+box.width, y1: box.y+span, y2: box.y+span});
      split(branch.first, {...box, height: span});
      split(branch.second, {...box, y: box.y+span, height: box.height-span});
    }
  }
  split(data.tree, frame);
  return { frame, cells, dividers };

}

import{airLensCityGeometry}from'../_shared/airlens.ts';
export type StageBox=readonly[number,number,number,number];
export interface StageEvent{category:number;weight:number;children?:StageEvent[]}
export interface StageSequence{city:number;values:number[]}
export interface StageGroup{mode:'auto'|'sequence'|'icicle';treeSource?:'provided'|'prefix';members:number[];cityBox:StageBox;plotBox:StageBox;treeBox:StageBox;treeGap?:number;stackWidth:number;stackBoxes?:readonly[StageBox,StageBox];totalWeight:number;tree:StageEvent[];start:number[];end:number[];sequences:StageSequence[]}
export interface AirLensStageData{frame:readonly[number,number];cardBox:StageBox;headerBox:StageBox;globalBox:StageBox;rangeFraction:readonly[number,number];studyDates?:readonly[string,string];startDate:string;endDate:string;palette:string[];distribution:number[];grid:(readonly[number,number])[];matrixInset:readonly[number,number];matrixSpacing:number;dotRadius:number;strokeWidth:number;fontSize:number;plotOpacity:number;endOpacity:number;cellGap:number;sequenceOpacity?:number;sequenceFill?:number;sequenceLinkOffset?:number;modePolicy?:'paper';groups:StageGroup[];reference?:readonly[number,number,number,number];atlasSize?:readonly[number,number]}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);const unit=(v:unknown)=>finite(v)&&v>=0&&v<=1;
export function stageDays(start:string,end:string){const parse=(s:string)=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Date must use YYYY-MM-DD.');const date=new Date(s+'T00:00:00Z');if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==s)throw Error('Date does not exist.');return+date;};const n=(parse(end)-parse(start))/86400000+1;if(n<1)throw Error('Phase cannot end before it starts.');return n;}
export function prefixEventTree(sequences:readonly(readonly number[])[]):StageEvent[]{const roots:StageEvent[]=[];for(const sequence of sequences){let siblings=roots;for(const c of sequence.filter((v,i)=>i===0||v!==sequence[i-1])){if(!Number.isInteger(c)||c<0)throw Error('Invalid pattern number.');let node=siblings.find(n=>n.category===c);if(!node){node={category:c,weight:0,children:[]};siblings.push(node);}node.weight++;siblings=node.children??(node.children=[]);}}return roots;}
export function flattenStageTree(roots:StageEvent[],prefix:number[]=[]):{node:StageEvent;path:number[]}[]{return roots.flatMap((node,i)=>[{node,path:[...prefix,i]},...flattenStageTree(node.children??[],[...prefix,i])]);}
export function airLensStageGeometry(d:AirLensStageData){
 const days=stageDays(d.startDate,d.endDate),box=(b:StageBox)=>b.length===4&&b.every(finite)&&b[2]>0&&b[3]>0,category=(c:number)=>Number.isInteger(c)&&c>=0&&c<d.palette.length;
 if(![...d.frame,...d.matrixInset,d.matrixSpacing,d.dotRadius,d.strokeWidth,d.fontSize,d.plotOpacity,d.endOpacity,d.cellGap,d.sequenceOpacity??1,d.sequenceFill??.65].every(finite)||d.frame.some(v=>v<=0)||![d.cardBox,d.headerBox,d.globalBox].every(box)||!d.palette.length||d.palette.some(c=>!/^#[0-9a-f]{6}$/i.test(c))||d.distribution.length!==d.palette.length||d.distribution.some(v=>!finite(v)||v<0)||!d.rangeFraction.every(unit)||d.rangeFraction[1]<d.rangeFraction[0]||!d.grid.length||d.grid.some(p=>p.length!==2||!p.every(finite))||d.matrixSpacing<=0||d.dotRadius<=0||d.strokeWidth<0||d.fontSize<=0||!unit(d.plotOpacity)||!unit(d.endOpacity)||!unit(d.sequenceOpacity??1)||!unit(d.sequenceFill??.65)||d.cellGap<0||!d.groups.length)throw Error('Invalid phase card scale, pattern color, range, city grid or distribution. Null cannot count as zero.');
 const sequenceLinkOffset = d.sequenceLinkOffset ?? 0;
 if (!finite(sequenceLinkOffset) || Math.abs(sequenceLinkOffset) > .5) throw Error('City connector offset must be within half a row height.');
 const [headerX, headerY, headerWidth, headerHeight] = d.headerBox;
 let [rangeStart, rangeEnd] = d.rangeFraction;
 const trackInset = d.studyDates ? 2 : 0;
 if (d.studyDates) {
  const [first, last] = d.studyDates;
  const studyLength = stageDays(first, last);
  if (d.startDate < first || d.endDate > last || headerWidth <= trackInset || headerHeight <= 2 * trackInset) {
    throw Error('Phases must lie within the study dates and the header must accommodate date highlighting.');
  }
  rangeStart = (stageDays(first, d.startDate) - 1) / studyLength;
  rangeEnd = stageDays(first, d.endDate) / studyLength;
 }
 function stack(values:number[],b:StageBox){if(values.length!==d.palette.length||values.some(v=>!finite(v)||v<0))throw Error('Invalid mode distribution weights.');const total=values.reduce((a,b)=>a+b,0);let y=b[1];return values.flatMap((v,i)=>{const h=total?b[3]*v/total:0,r={x:b[0],y,width:b[2],height:h,fill:d.palette[i]!,category:i};y+=h;return h>0?[r]:[];});}
 const groups=d.groups.map((g,gi)=>{
  if((g.treeSource!==undefined&&!['provided','prefix'].includes(g.treeSource))||!['auto','sequence','icicle'].includes(g.mode)||![g.cityBox,g.plotBox,g.treeBox].every(box)||!finite(g.stackWidth)||g.stackWidth<=0||g.stackWidth*2>=g.plotBox[2]||!finite(g.totalWeight)||g.totalWeight<=0||!g.members.length||new Set(g.members).size!==g.members.length||g.members.some(v=>!Number.isInteger(v)||v<0||v>=d.grid.length))throw Error('Invalid community members, layout or total weight.');
  if (g.stackBoxes && (g.stackBoxes.length !== 2 || !g.stackBoxes.every(box))) throw Error('Stacked endpoint bars require two valid frames.');
  const seen=new Set<StageEvent>();function validate(nodes:StageEvent[],budget:number):number{let sum=0,maxDepth=0;for(const n of nodes){if(seen.has(n)||!category(n.category)||!finite(n.weight)||n.weight<0)throw Error('Cycle, duplicate node or invalid mode or weight in event tree.');seen.add(n);sum+=n.weight;maxDepth=Math.max(maxDepth,1+validate(n.children??[],n.weight));}if(sum>budget+1e-8)throw Error('Combined child weights cannot exceed parent weight. Root weight cannot exceed community total.');return maxDepth;}
  const paperMode = days <= 30 && g.members.length < 5 ? 'sequence' : 'icicle';
  if (d.modePolicy === 'paper' && g.mode !== 'auto' && g.mode !== paperMode) {
    throw Error(`Community display mode violates the paper’s phase transition rules. This phase requires ${paperMode}.`);
  }
  const mode = g.mode === 'auto' ? paperMode : g.mode;
  const tree=g.treeSource==='prefix'?prefixEventTree(g.sequences.map(s=>s.values)):g.tree,depth=validate(tree,g.totalWeight);
  const city=airLensCityGeometry({mode:'membership',frame:d.frame,center:[g.cityBox[0]+g.cityBox[2]/2,g.cityBox[1]+g.cityBox[3]/2],radius:g.cityBox[2]/2,ringWidth:0,cityOrigin:[g.cityBox[0]+d.matrixInset[0],g.cityBox[1]+d.matrixInset[1]],spacing:d.matrixSpacing,dotRadius:d.dotRadius,strokeWidth:d.strokeWidth,hovered:false,temporal:[0],cities:d.grid.map((grid,i)=>({grid,member:g.members.includes(i),included:false,frequency:0,previous:0,next:0}))}).cities;
  const cells:{x:number;y:number;width:number;height:number;fill:string;city:number;time:number}[]=[],links:string[]=[],nodes:{x:number;y:number;width:number;height:number;fill:string;path:number[];weight:number;category:number}[]=[];
  if(mode==='sequence'){
   if(g.sequences.length!==g.members.length||new Set(g.sequences.map(s=>s.city)).size!==g.sequences.length||g.sequences.some(s=>!g.members.includes(s.city)||s.values.length!==days||!s.values.every(category)))throw Error('City time series must cover every community member with day counts matching the date range.');
   const rowH=g.plotBox[3]/g.sequences.length,step=g.plotBox[2]/days,barH=rowH*(d.sequenceFill??.65);
    g.sequences.forEach((sequence, row) => {
    const cy = g.plotBox[1] + rowH * (row + .5);
    const linkY = cy + rowH * sequenceLinkOffset;
    const source = city[sequence.city]!;
    const mid = (source.x + g.plotBox[0]) / 2;
    links.push(`M${source.x},${source.y} C${mid},${source.y} ${mid},${linkY} ${g.plotBox[0]},${linkY}`);
    sequence.values.forEach((category, day) => cells.push({
      x: g.plotBox[0] + day * step, y: cy - barH / 2, width: Math.max(0, step - d.cellGap),
      height: barH, fill: d.palette[category]!, city: sequence.city, time: day,
    }));
   });
  }else{
   if(!depth)throw Error('Hierarchical mode requires an event tree. A blank image is invalid.');const step=g.treeBox[2]/depth,scale=g.treeBox[3]/g.totalWeight;
   const gap = g.treeGap ?? d.cellGap;
   if (g.treeGap !== undefined && (!finite(gap) || gap < 0 || gap >= step)) throw Error('Icicle column gap must be smaller than column pitch.');
   function layout(items:StageEvent[],level:number,y:number,prefix:number[]){items.forEach((n,i)=>{const h=n.weight*scale,path=[...prefix,i];if(h>0)nodes.push({x:g.treeBox[0]+level*step,y,width:Math.max(0,step-gap),height:h,fill:d.palette[n.category]!,path,weight:n.weight,category:n.category});layout(n.children??[],level+1,y,path);y+=h;});}layout(tree,0,g.treeBox[1],[]);
  }
  const [plotX, plotY, plotWidth, plotHeight] = g.plotBox;
  const [startBox, endBox] = g.stackBoxes ?? [
    [plotX, plotY, g.stackWidth, plotHeight],
    [plotX + plotWidth - g.stackWidth, plotY, g.stackWidth, plotHeight],
  ];
  return {index:gi,mode,city,cells,links,nodes,start:stack(g.start,startBox),end:stack(g.end,endBox)};
 });
 const all=[d.cardBox,d.headerBox,d.globalBox,...d.groups.flatMap(g=>[g.cityBox,g.plotBox,g.treeBox,...(g.stackBoxes??[])])],pad=d.strokeWidth+1,left=Math.min(0,...all.map(b=>b[0]-pad)),top=Math.min(0,...all.map(b=>b[1]-pad)),right=Math.max(d.frame[0],...all.map(b=>b[0]+b[2]+pad)),bottom=Math.max(d.frame[1],...all.map(b=>b[1]+b[3]+pad));
 const trackWidth = headerWidth - trackInset;
 return {days, groups, distribution:stack(d.distribution,d.globalBox),
         range:{x:headerX+trackInset+trackWidth*rangeStart,y:headerY+trackInset,
                width:trackWidth*(rangeEnd-rangeStart),height:headerHeight-2*trackInset,
                ...(d.studyDates ? {style:{fill:'#7db8d9', fillOpacity:1, stroke:'none'}} : {})},
         viewBox:[left,top,right-left,bottom-top].join(' ')};
}

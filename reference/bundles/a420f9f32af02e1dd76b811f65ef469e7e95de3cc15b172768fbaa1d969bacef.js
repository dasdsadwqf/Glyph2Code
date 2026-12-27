var GlyphReference=(function(d,a){"use strict";const x={figure1:[[16,128,70],[11,127,66],[14,127,66],[16,124,66],[15,123,65],[29,143,76],[55,172,87],[57,171,87],[60,169,87],[61,169,90],[61,168,91],[67,168,92],[102,186,98],[130,197,101],[133,197,101],[133,197,104],[130,197,104],[133,197,103],[142,200,105],[177,215,118],[188,221,125],[188,217,122],[187,214,121],[189,214,124],[193,212,127],[209,222,141],[229,236,161],[230,236,163],[229,235,163],[232,237,166],[233,236,165],[236,233,162],[246,238,166],[252,238,167],[252,237,166],[249,237,165],[250,238,163],[254,239,161],[255,228,149],[250,208,129],[251,200,122],[251,198,120],[251,200,117],[252,198,117],[254,197,118],[248,179,104],[241,144,87],[245,140,87],[247,141,85],[244,145,84],[242,144,83],[242,138,83],[233,99,61],[232,80,54],[233,78,55],[231,82,56],[229,82,53],[230,81,52],[230,73,52],[192,40,36],[192,34,38],[192,32,40],[192,30,40],[195,30,44],[200,29,46]],figure5:[[4,110,58],[6,117,62],[10,125,64],[12,132,69],[15,138,73],[23,146,76],[28,152,80],[39,158,82],[52,164,85],[64,170,87],[76,176,90],[87,181,93],[99,187,98],[110,191,99],[119,194,100],[129,197,102],[139,200,103],[149,203,104],[158,206,104],[167,209,108],[175,212,113],[183,215,119],[190,218,124],[198,222,129],[206,225,133],[214,228,139],[220,231,146],[226,234,153],[231,236,162],[237,239,169],[242,242,177],[247,245,185],[250,246,187],[251,247,180],[252,244,171],[254,239,162],[253,234,155],[254,230,148],[253,224,142],[254,218,135],[254,210,129],[255,204,122],[254,197,115],[253,188,109],[251,181,102],[250,172,96],[249,163,92],[248,153,88],[247,143,83],[245,133,78],[244,123,73],[244,113,69],[240,103,64],[236,95,60],[232,85,56],[228,76,51],[223,69,47],[219,59,41],[213,49,39],[206,40,40],[199,33,40],[191,31,40],[183,31,41],[175,31,40],[168,30,41]]},f=(...t)=>{if(t.some(n=>typeof n!="number"||!Number.isFinite(n)))throw Error("Finite numeric values required")};function M(t){if(t.length<2)throw Error("At least two PDF samples required");let n=0,r=0,i=0;for(let o=0;o<t.length;o++){const[s,c]=t[o];if(f(s,c),c<0)throw Error("Nonnegative PDF weights required");if(o===0)continue;const[m,u]=t[o-1],e=s-m;if(e<=0)throw Error("PDF values must be strictly ordered");const w=(u+c)/2,k=u/6+c/3;n+=e*w,r+=e*(m*w+e*k),i+=e*(m*m*w+2*m*e*k+e*e*(u/12+c/4))}if(n<=0)throw Error("PDF must have positive integral");const l=r/n;return{area:n,mean:l,variance:Math.max(0,i/n-l*l)}}function S(t,n){f(n);const{area:r}=M(t);let i=0;for(let l=1;l<t.length;l++){const[o,s]=t[l-1],[c,m]=t[l];if(n>=c)continue;const u=Math.max(o,n),e=s+(m-s)*(u-o)/(c-o);i+=(c-u)*(e+m)/2}return Math.max(0,Math.min(1,i/r))}const T=[[0,104,55],[26,152,80],[102,189,99],[166,217,106],[217,239,139],[255,255,191],[254,224,139],[253,174,97],[244,109,67],[215,48,39],[165,0,38]];function P(t,n="rdylgn"){if(f(t),t<0||t>1)throw Error("Risk probability must be in [0,1]");if(!["rdylgn","ocean-forecast","ocean-forecast-teaser"].includes(n))throw Error("Unknown risk color map");const r=n==="ocean-forecast"?x.figure5:n==="ocean-forecast-teaser"?x.figure1:T,i=r.length-1,l=t*i,o=Math.min(i-1,Math.floor(l)),s=l-o;return r[o].map((c,m)=>Math.round(c*(1-s)+r[o+1][m]*s))}function q(t){const n=t.meanStrokeWidth??Math.max(1.1,t.strokeWidth);if(f(n),n<0)throw Error("Invalid mean stroke");if(f(...t.frame,t.center,...t.domain,...t.range,t.strokeWidth),t.frame.some(e=>e<=0)||t.domain[1]<=t.domain[0]||t.range[0]===t.range[1]||t.strokeWidth<0)throw Error("Invalid frame, domain, range or stroke");const r=e=>t.range[0]+(e-t.domain[0])/(t.domain[1]-t.domain[0])*(t.range[1]-t.range[0]);t.riskThreshold!==void 0&&f(t.riskThreshold);const i=[],l=[t.left,t.right].map((e,w)=>{if(f(e.offset,e.spread,e.halfWidth),e.spread<=0||e.halfWidth<=0)throw Error("Positive spread and width required");const k=M(e.density),B=Math.max(...e.density.map(h=>h[1])),v=t.riskThreshold!==void 0?S(e.density,k.mean+(t.riskThreshold-e.offset-k.mean)/e.spread):e.risk;e.mean!==void 0&&f(e.mean);const E=h=>k.mean+(h-k.mean)*e.spread+e.offset,b=w===0?-1:1,p=e.density.map(([h,g])=>[t.center+b*e.halfWidth*g/B,r(E(h))]),Y=p[0],I=p[p.length-1],W=[[t.center,Y[1]],...p,[t.center,I[1]]];i.push(...W);const y=e.mean??k.mean;let _=0;for(let h=1;h<e.density.length;h++){const[g,F]=e.density[h-1],[j,R]=e.density[h];if(y>=g&&y<=j){_=(F+(R-F)*(y-g)/(j-g))/B*e.halfWidth;break}}return{path:W.map((h,g)=>(g?"L":"M")+h.join(",")).join("")+"Z",fill:"rgb("+P(v,t.colorMap).join(",")+")",risk:v,meanY:r(E(y)),meanX:t.center+b*_,showMean:e.showMean??!1}}),o=t.strokeWidth/2,s=Math.min(0,Math.floor(Math.min(...i.map(e=>e[0]))-o)),c=Math.min(0,Math.floor(Math.min(...i.map(e=>e[1]))-o)),m=Math.max(t.frame[0],Math.ceil(Math.max(...i.map(e=>e[0]))+o)),u=Math.max(t.frame[1],Math.ceil(Math.max(...i.map(e=>e[1]))+o));return{sides:l,meanStrokeWidth:n,viewBox:[s,c,m-s,u-c]}}const C=["viewBox"],D=["x","y","width","height"],N=["d","fill","stroke-width"],G=["x1","x2","y1","y2","stroke","stroke-width"],L={key:1,role:"status"},O={ovis:a.defineComponent({__name:"OvisGlyph",props:{data:{}},setup(t){const n=t,r=a.computed(()=>{try{return q(n.data)}catch{return null}});return(i,l)=>r.value?(a.openBlock(),a.createElementBlock("svg",{key:0,viewBox:r.value.viewBox.join(" "),xmlns:"http://www.w3.org/2000/svg",role:"img","aria-label":"Ovis 双侧分布 glyph"},[a.createElementVNode("rect",{x:r.value.viewBox[0],y:r.value.viewBox[1],width:r.value.viewBox[2],height:r.value.viewBox[3],fill:"white"},null,8,D),(a.openBlock(!0),a.createElementBlock(a.Fragment,null,a.renderList(r.value.sides,(o,s)=>(a.openBlock(),a.createElementBlock("path",{key:"pdf"+s,d:o.path,fill:o.fill,stroke:"#81897e","stroke-width":t.data.strokeWidth,"stroke-linejoin":"round","data-ovis-density":""},null,8,N))),128)),(a.openBlock(!0),a.createElementBlock(a.Fragment,null,a.renderList(r.value.sides,(o,s)=>(a.openBlock(),a.createElementBlock(a.Fragment,{key:"mean"+s},[o.showMean?(a.openBlock(),a.createElementBlock("line",{key:0,x1:t.data.center,x2:o.meanX,y1:o.meanY,y2:o.meanY,stroke:t.data.meanColor??"#62665d","stroke-width":r.value.meanStrokeWidth,"data-ovis-mean":""},null,8,G)):a.createCommentVNode("v-if",!0)],64))),128))],8,C)):(a.openBlock(),a.createElementBlock("p",L,"请检查分布采样、风险概率及显示范围。"))}})};function V({design:t,style:n,record:r,options:{recordProp:i}}){const l=i?{...n,[i]:{...n[i],...r}}:{...n,...r};return{component:O[t],props:l}}return d.resolve=V,Object.defineProperty(d,Symbol.toStringTag,{value:"Module"}),d})({},Vue);

var OriginalOvisResolver = GlyphReference.resolve;
var OvisSourceModes = {};
(function(exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adaptRiskRecord = adaptRiskRecord;
function adaptRiskRecord(mode, record) {
    if (mode === 'eddy-classification' && 'eddyClassifications' in record) {
        const members = record.eddyClassifications;
        if (!Array.isArray(members) || members.length === 0 || members.some(flag => typeof flag !== 'boolean')) {
            throw new Error('涡旋分类结果须为非空的布尔观测数组');
        }
        const risk = members.filter(Boolean).length / members.length;
        return {
            left: { ...record.left, label: '距最近涡旋中心距离', offset: 0, spread: 1, showMean: true, risk },
            right: { ...record.right, label: '海面高度', offset: 0, spread: 1, showMean: true, risk },
        };
    }
    if (mode === 'sea-level-threshold' && 'densityCm' in record) {
        if (!Number.isFinite(record.criticalSeaLevelCm)) {
            throw new Error('临界海面高度须为明确的有限厘米值');
        }
        const side = {
            label: '海面高度（cm）', density: record.densityCm, halfWidth: 30.7,
            offset: 0, spread: 1, showMean: true,
        };
        return {
            left: side,
            right: side,
            // Renderer's exact piecewise-linear upper-tail integration uses this shared cut.
            riskThreshold: record.criticalSeaLevelCm,
        };
    }
    throw new Error('记录字段与对应论文的风险机制不一致');
}

})(OvisSourceModes);
GlyphReference = { resolve(payload) {
  if (payload.design !== "ovis-sea-level-threshold") throw Error('Unexpected design for Ovis source adapter');
  const record = OvisSourceModes.adaptRiskRecord("sea-level-threshold", payload.record);
  return OriginalOvisResolver({...payload, design:'ovis', record});
}};

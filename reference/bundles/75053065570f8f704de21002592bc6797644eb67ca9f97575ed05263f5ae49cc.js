var GlyphReference=(function(w,e){"use strict";function M(t){return t.map((a,l)=>({fill:a.matched?a.color:"#888988",slot:[[0,0],[2,0],[0,1],[1,1],[2,1]][l]}))}function b(t,a){return t.flatMap((l,r)=>{if(a&&!l.matched)return[];const d=l.bearing*Math.PI/180,s=Math.max(0,l.distance);return[{index:r,x:s*Math.cos(d),y:s*Math.sin(d),fill:l.matched?l.color:"#d9d9d9"}]})}const $=["viewBox"],S=["x","y","width","height","fill"],p=["transform"],R=["x","y","width","height","fill"],V=["x2","y2","stroke-width"],F=["x","y","width","height"],j=["rx","ry"],C=["data-user","cx","cy","rx","ry","fill"],N=["cx","cy","rx","ry","stroke-width"],y=e.defineComponent({__name:"PopiGlyph",props:{data:{}},setup(t){const a=t,l=e.computed(()=>{const o=a.data,[c,n]=o.reference.slice(2);if(o.mode==="grid"||!o.selected||!o.selectionRing)return[0,0,c,n];const m=o.selectionRing,[k,i]=o.anchor.map((u,O)=>u+m.center[O]*o.scale),[h,f]=m.radius.map(u=>(u+m.width/2)*o.scale),g=Math.min(0,k-h),B=Math.min(0,i-f);return[g,B,Math.max(c,k+h)-g,Math.max(n,i+f)-B]}),r=e.computed(()=>`translate(${a.data.anchor.join(" ")}) scale(${a.data.scale})`),d=e.computed(()=>a.data.mode==="grid"?M(a.data.filters):[]),s=e.computed(()=>a.data.mode==="grid"?[]:b(a.data.collaborators,a.data.hideUnmatched));return(o,c)=>(e.openBlock(),e.createElementBlock("svg",{viewBox:l.value.join(" "),role:"img","aria-label":"PoPI glyph"},[e.createElementVNode("rect",{x:l.value[0],y:l.value[1],width:l.value[2],height:l.value[3],fill:t.data.background},null,8,S),e.createElementVNode("g",{transform:r.value},[t.data.mode==="grid"?(e.openBlock(!0),e.createElementBlock(e.Fragment,{key:0},e.renderList(d.value,(n,m)=>(e.openBlock(),e.createElementBlock("rect",{key:m,"data-popi-filter":"",x:n.slot[0]*(t.data.gap+t.data.cellSize),y:n.slot[1]*(t.data.gap+t.data.cellSize),width:t.data.cellSize,height:t.data.cellSize,fill:n.fill},null,8,R))),128)):(e.openBlock(),e.createElementBlock(e.Fragment,{key:1},[(e.openBlock(!0),e.createElementBlock(e.Fragment,null,e.renderList(t.data.mode==="radial"?s.value:[],n=>(e.openBlock(),e.createElementBlock("line",{key:n.index,x2:n.x,y2:n.y,stroke:"#a5a5a5","stroke-width":t.data.linkWidth},null,8,V))),128)),t.data.mode==="table"?(e.openBlock(),e.createElementBlock("rect",{key:0,x:-t.data.core[0],y:-t.data.core[1],width:t.data.core[0]*2,height:t.data.core[1]*2,fill:"#d9d9d9"},null,8,F)):(e.openBlock(),e.createElementBlock("ellipse",{key:1,rx:t.data.core[0],ry:t.data.core[1],fill:"#d9d9d9"},null,8,j)),(e.openBlock(!0),e.createElementBlock(e.Fragment,null,e.renderList(s.value,n=>(e.openBlock(),e.createElementBlock("ellipse",{key:n.index,"data-popi-user":"","data-user":n.index,cx:n.x,cy:n.y,rx:t.data.marker[0],ry:t.data.marker[1],fill:n.fill},null,8,C))),128)),t.data.selected&&t.data.selectionRing?(e.openBlock(),e.createElementBlock("ellipse",{key:2,"data-popi-selected":"",cx:t.data.selectionRing.center[0],cy:t.data.selectionRing.center[1],rx:t.data.selectionRing.radius[0],ry:t.data.selectionRing.radius[1],"stroke-width":t.data.selectionRing.width,stroke:"#fff",fill:"none"},null,8,N)):e.createCommentVNode("v-if",!0)],64))],8,p)],8,$))}}),x=t=>Number.isFinite(t)?Math.max(0,t):0;function z(t,a,l,r,d,s=!1){const o=l.map((i,h)=>({value:x(i),weight:x(r[h]??1)}));t!=="histogram"&&o.sort((i,h)=>s?h.value-i.value:i.value-h.value);const c=o.reduce((i,h)=>i+h.weight,0),n=x(a),m=x(d);let k=0;return o.filter(i=>i.weight>0).map(({value:i,weight:h})=>{const f=n*h/c,g=t==="ordinal"?m:i,B=t==="ordinal"?-(Math.round(i)+1)*m:0-g,u={x:k,y:B,width:f,height:g};return k+=f,u})}function L(t){return t.length?(t[t.length-1],`M 0 0 ${t.map(({x:l,y:r,width:d})=>`V ${r} H ${l+d}`).join(" ")} V 0 H 0 Z`):""}const P=["viewBox"],T=["d","fill"],G=["x","y","width","height","fill","data-thread-mark"],H=["x2","stroke","stroke-width"],E=e.defineComponent({__name:"ThreadStatesGlyph",props:{values:{}},setup(t){const a=t,l=e.computed(()=>{const{mode:s,amount:o,values:c,weights:n,ordinalPitch:m,descending:k}=a.values;return z(s,o,c,n,m,k)}),r=e.computed(()=>{const s=Math.max(80,a.values.amount),o=Math.max(24,...l.value.map(c=>-c.y));return`${(a.values.amount-s)/2-2} ${-o-2} ${s+4} ${o+6}`}),d=e.computed(()=>a.values.baseline==="neutral"?a.values.color:"#cacbcd");return(s,o)=>(e.openBlock(),e.createElementBlock("svg",{viewBox:r.value,role:"img","aria-label":"ThreadStates 特征分布 glyph"},[t.values.mode==="numeric"?(e.openBlock(),e.createElementBlock("path",{key:0,d:e.unref(L)(l.value),fill:d.value,"data-thread-area":""},null,8,T)):(e.openBlock(!0),e.createElementBlock(e.Fragment,{key:1},e.renderList(l.value,(c,n)=>(e.openBlock(),e.createElementBlock("rect",{key:n,x:c.x,y:c.y,width:c.width,height:c.height,fill:d.value,"data-thread-mark":n},null,8,G))),128)),t.values.baseline!=="none"?(e.openBlock(),e.createElementBlock("line",{key:2,x1:"0",x2:t.values.amount,y1:"1",y2:"1",stroke:t.values.baseline==="state"?t.values.color:"#7f8084","stroke-width":t.values.baseline==="state"?1.9:.74,"data-thread-baseline":""},null,8,H)):e.createCommentVNode("v-if",!0)],8,P))}}),I={"popi-grid":y,"popi-list":y,"popi-radial":y,"popi-table":y,"thread-states-histogram":E,"thread-states-numeric":E,"thread-states-ordinal":E};function A({design:t,style:a,record:l,options:{recordProp:r}}){const d=r?{...a,[r]:{...a[r],...l}}:{...a,...l};return{component:I[t],props:d}}return w.resolve=A,Object.defineProperty(w,Symbol.toStringTag,{value:"Module"}),w})({},Vue);
// Add source-specific guides to the existing ThreadStates Vue tree.
;(() => {
  const original=GlyphReference.resolve;
  const bound=new WeakMap();
  const names=new Set(['thread-states-histogram','thread-states-numeric','thread-states-ordinal']);
  function bind(component) {
    if (bound.has(component)) return bound.get(component);
    const anchored=Vue.defineComponent({name:'ThreadStatesAnchored',props:component.props,
      setup(props,context) {
        const render=component.setup(props,context);
        return (...args) => {
          const tree=render(...args);
          const data=props.values;
          const style=data.sourceGuides;
          let last=null;
          const visit=node=>{
            if (!node || typeof node!=='object') return;
            if (node.props && 'data-thread-baseline' in node.props) {
              Object.assign(node.props,{y1:style.offset,y2:style.offset,stroke:'#7f8084','stroke-width':style.width});
            }
            if (node.props && 'data-thread-area' in node.props && node.props.d) {
              Object.assign(node.props,{stroke:data.color,'stroke-width':style.width});
            }
            if (node.props && 'data-thread-mark' in node.props) last=node;
            if (Array.isArray(node.children)) node.children.forEach(visit);
          };
          visit(tree);
          if (data.mode==='ordinal' && last && data.amount>0) {
            const x=Math.max(0,data.amount-style.rightInset);
            const guide=Vue.h('line',{'data-thread-right-edge':'', x1:x,x2:x,y1:style.offset,y2:last.props.y,
              stroke:'#7f8084','stroke-width':style.width});
            tree.children.push(guide);
            tree.dynamicChildren=null;
          }
          return tree;
        };
      },
    });
    bound.set(component,anchored);
    return anchored;
  }
  GlyphReference={...GlyphReference,resolve(input){
    const resolved=original(input);
    return names.has(input.design) ? {...resolved,component:bind(resolved.component)} : resolved;
  }};
})();

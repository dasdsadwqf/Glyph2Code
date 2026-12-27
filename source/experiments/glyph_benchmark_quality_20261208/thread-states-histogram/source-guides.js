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

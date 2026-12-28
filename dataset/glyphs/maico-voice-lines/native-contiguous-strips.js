// The paper uses contiguous filled Canvas bands. Rasterize shared grid edges together.
;(() => {
  const original=GlyphReference.resolve;
  const wrappers=new WeakMap();
  const getComponent=(component)=>{
    if (wrappers.has(component)) return wrappers.get(component);
    const wrapped=Vue.defineComponent({name:'MaicoVoiceAnchored',props:component.props,
      setup(props,context) {
        const render=component.setup(props,context);
        const amend=node=>{
          if (!node || typeof node!=='object') return;
          if (node.type==='rect' && node.props?.['data-channel']==='voice-interval') {
            node.props['shape-rendering']='crispEdges';
          }
          if (Array.isArray(node.children)) node.children.forEach(amend);
        };
        return (...args)=>{
          const tree=render(...args);
          amend(tree);
          return tree;
        };
      },
    });
    wrappers.set(component,wrapped);
    return wrapped;
  };
  GlyphReference={...GlyphReference,resolve(input){
    const resolved=original(input);
    return input.design==='maico-voice-lines' ? {...resolved,component:getComponent(resolved.component)} : resolved;
  }};
})();

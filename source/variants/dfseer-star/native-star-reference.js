// Keep the published point colors by angular slot while reusing the DFSeer Vue render tree.
;(() => {
  const original = GlyphReference.resolve;
  const wrapped = new WeakMap();
  function bind(component) {
    const cached = wrapped.get(component);
    if (cached) return cached;
    const result = Vue.defineComponent({
      name:'DFSeerStarAnchored', props:component.props,
      setup(props, context) {
        const render = component.setup(props, context);
        const inspect = node => {
          if (!node || typeof node!=='object') return;
          if (node.type==='circle' && node.props && 'data-df-model' in node.props) {
            const i=Number(node.props['data-df-model'].split('-').at(-1))-1;
            node.props.fill=props.data.pointColors[i];
          }
          if (Array.isArray(node.children)) node.children.forEach(inspect);
        };
        return (...args) => {
          const tree=render(...args);
          inspect(tree);
          return tree;
        };
      },
    });
    wrapped.set(component,result);
    return result;
  }
  GlyphReference = {...GlyphReference, resolve(input) {
    const resolved=original(input);
    return input.design==='dfseer-star' ? {...resolved,component:bind(resolved.component)} : resolved;
  }};
})();

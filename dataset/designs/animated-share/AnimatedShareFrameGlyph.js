const component = {
  name: 'AnimatedShareFrameGlyph',
  props: ['plan', 'record'],
  setup(props) {
    return () => {
      const share = props.record.displayedShare;
      if (!Number.isFinite(share) || share < .1 || share > .95) throw Error('Invalid source display arc');
      const plan = { ...props.plan, share };
      const doc = new DOMParser().parseFromString(frameMarkup(plan), 'image/svg+xml');
      const svg = doc.documentElement;
      const [x, y, width, height] = plan.nativeQuad;
      const roles = ['background', 'spoon', 'fork', 'track', 'arc', 'endpoint', 'numerals', 'unit'];
      for (const [i, child] of [...svg.children].entries()) child.setAttribute('data-share-role', roles[i]);
      return Vue.h('svg', { viewBox: `0 0 ${plan.frameWidth} ${plan.frameHeight}`, overflow: 'hidden', role: 'img',
        'aria-label': 'Animated ratio ring', 'data-source-display-frame': 'true' }, [
        Vue.h('g', { transform: `translate(${x} ${y}) scale(${width / 1280} ${height / 720})`, innerHTML: svg.innerHTML }),
      ]);
    };
  },
};

window.GlyphReference = {
  resolve({ design, record, style }) {
    if (design !== 'animated-share') throw Error(`Unexpected design ${design}`);
    return { component, props: { ...style, record } };
  },
};

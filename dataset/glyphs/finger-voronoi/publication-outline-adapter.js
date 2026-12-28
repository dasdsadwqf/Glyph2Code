
(() => {
  const previous = window.GlyphReference;
  const component = Vue.defineComponent({
    name: 'FingerVoronoiPublicationGlyph',
    props: ['shape', 'data', 'outlineRatio'],
    setup(props) {
      return () => {
        const { hull, strokeWidth, frame, sites, stroke } = props.data;
        const xs = hull.map(point => point[0]);
        const ys = hull.map(point => point[1]);
        const x = Math.min(0, Math.min(...xs) - strokeWidth);
        const y = Math.min(0, Math.min(...ys) - strokeWidth);
        const width = Math.max(frame[0], Math.max(...xs) + strokeWidth) - x;
        const height = Math.max(frame[1], Math.max(...ys) + strokeWidth) - y;
        return Vue.h('svg', { viewBox: [x, y, width, height].join(' '), role: 'img',
          'aria-label': 'Voronoi branches' }, [
          Vue.h(props.shape, { data: props.data }),
          sites.length ? Vue.h('polygon', {
            points: hull.map(point => point.join(',')).join(' '),
            fill: 'none', stroke, 'stroke-width': strokeWidth * props.outlineRatio,
            'stroke-linejoin': 'miter', 'data-published-outline': '',
          }) : null,
        ]);
      };
    },
  });
  window.GlyphReference = {
    ...previous,
    resolve(payload) {
      const resolved = previous.resolve(payload);
      if (payload.design !== 'finger-voronoi') return resolved;
      return { component, props: { ...resolved.props, shape: resolved.component,
        outlineRatio: payload.style.outlineRatio } };
    },
  };
})();

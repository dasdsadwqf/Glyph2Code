// A fixed rectangular display makes sound direction observable without the transcript.
;(() => {
  const render = GlyphReference.resolve;
  const component = Vue.defineComponent({
    name: 'SpeechCompassEdgeBoundary',
    props: ['data'],
    setup(props) {
      return () => {
        const {frame, maxRadius, ink, background, azimuth, confidence} = props.data;
        const [width, height] = frame;
        const angle = azimuth * Math.PI / 180;
        const dx = Math.cos(angle), dy = -Math.sin(angle);
        const xScale = width / (2 * Math.abs(dx));
        const yScale = height / (2 * Math.abs(dy));
        const vertical = xScale <= yScale;
        const scale = Math.min(xScale, yScale);
        const x = vertical ? (dx < 0 ? 0 : width) : width/2 + scale*dx;
        const y = vertical ? height/2 + scale*dy : (dy < 0 ? 0 : height);
        const r = confidence * maxRadius;
        const side = vertical ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'top' : 'bottom');
        const [x0,y0,x1,y1,sweep] = vertical
          ? [x,y-r,x,y+r,dx < 0 ? 1 : 0]
          : [x-r,y,x+r,y,dy < 0 ? 0 : 1];
        return Vue.h('svg', {viewBox: `0 0 ${width} ${height}`, role: 'img',
          'aria-label': 'Sound arrival on display edge', style: 'overflow:hidden'}, [
          Vue.h('rect', {width, height, fill: background}),
          r > 0 && Vue.h('path', {d:`M ${x0} ${y0} A ${r} ${r} 0 0 ${sweep} ${x1} ${y1} Z`,
            fill: ink, 'data-edge-side': side, 'data-edge-radius': r, 'data-edge-center': `${x} ${y}`}),
        ]);
      };
    },
  });
  GlyphReference = {...GlyphReference, resolve(payload) {
    if (payload.design !== 'speech-edge') return render(payload);
    return {component, props: {data: {...payload.style.data, ...payload.record}}};
  }};
})();

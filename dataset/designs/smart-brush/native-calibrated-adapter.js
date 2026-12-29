function calibratedBrush(record, source) {
  const bins = source.bins.map(half => {
    const value = record.bins[half.bin];
    const isLeft = half.side === 'left';
    const pivot = isLeft ? half.lastX : half.firstX;
    const rightWidth = Math.round(value.width * 27);
    const width = isLeft ? rightWidth - 1 : rightWidth;
    const slope = isLeft ? value.leftSlope : value.rightSlope;
    const delta = slope - (half.edges[0][0] + half.edges[1][0]) / 2;
    return {
      ...half,
      firstX: isLeft ? pivot - width : pivot,
      lastX: isLeft ? pivot : pivot + width,
      edges: half.edges.map(([m, b]) => [m + delta, b + (half.anchor - pivot) * delta]),
    };
  });
  const scale = record.belowExtent;
  const arrow = source.arrow;
  const middle = (arrow.head[2] + arrow.head[3]) / 2;
  const origin = arrow.stem[0];
  const x = value => Math.round(middle + (value - middle) * scale);
  const y = value => Math.round(origin + (value - origin) * scale);
  const scaledArrow = scale === 1 ? arrow : {
    rgb: arrow.rgb,
    stem: [origin, y(arrow.stem[1]), x(arrow.stem[2]), x(arrow.stem[3])],
    head: [y(arrow.head[0]), y(arrow.head[1]), x(arrow.head[2]), x(arrow.head[3])],
  };
  return { ...source, bins, arrow: scaledArrow };
}

const component = {
  name: 'SmartBrushBenchmarkGlyph',
  props: ['data', 'source', 'summary'],
  setup(props) {
    return () => {
      const recipe = calibratedBrush(props.summary, props.source);
      const include = new Set(['axis', ...props.summary.bins.map((_, i) => `bin${i}`)]);
      if (props.summary.belowExtent > 0) include.add('arrow0');
      const raster = renderSmartBrushNativePublication(props.data, recipe, include);
      function paint(node) {
        if (!node) return;
        const graphics = node.getContext('2d');
        const image = new ImageData(raster.rgba, raster.width, raster.height);
        graphics.putImageData(image, 0, 0);
      }
      const geometry = JSON.stringify({ axis: recipe.axisNativeColumns, bins: recipe.bins,
        arrow: include.has('arrow0') ? recipe.arrow : null });
      return Vue.h('canvas', { ref: paint, width: raster.width, height: raster.height,
        'data-smart-brush-summary': geometry, role: 'img', 'aria-label': 'Smart Brushing interval range glyph' });
    };
  },
};

window.GlyphReference = {
  resolve({ design, record, style }) {
    if (design !== 'smart-brush') throw Error(`Unexpected design ${design}`);
    return { component, props: { ...style, summary: record } };
  },
};

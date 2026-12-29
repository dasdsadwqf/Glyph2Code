;(() => {
  const resolve = GlyphReference.resolve;
  const scoringSize = 256;

  function soften(context, width, height, sigma) {
    const pixels = context.getImageData(0, 0, width, height).data;
    const weights = Array.from({length: 7}, (_, i) => Math.exp(-0.5 * ((i - 3) / sigma) ** 2));
    const total = weights.reduce((sum, value) => sum + value, 0);
    const kernel = weights.map(weight => weight / total);
    const horizontal = new Float64Array(pixels.length);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const output = (y * width + x) * 4;
        for (let i = 0; i < kernel.length; i++) {
          const col = x + i - 3;
          if (col < 0 || col >= width) continue;
          const input = (y * width + col) * 4;
          const alpha = pixels[input + 3] * kernel[i];
          for (let ch = 0; ch < 3; ch++) horizontal[output + ch] += pixels[input + ch] * alpha / 255;
          horizontal[output + 3] += alpha;
        }
      }
    }
    const result = context.createImageData(width, height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const summed = [0, 0, 0, 0];
        for (let i = 0; i < kernel.length; i++) {
          const row = y + i - 3;
          if (row < 0 || row >= height) continue;
          const input = (row * width + x) * 4;
          for (let ch = 0; ch < 4; ch++) summed[ch] += horizontal[input + ch] * kernel[i];
        }
        const output = (y * width + x) * 4;
        result.data[output + 3] = summed[3];
        if (summed[3]) {
          for (let ch = 0; ch < 3; ch++) result.data[output + ch] = 255 * summed[ch] / summed[3];
        }
      }
    }
    context.putImageData(result, 0, 0);
  }

  function paint(canvas, geometry) {
    const [width, height] = geometry.frame;
    const context = () => Object.assign(document.createElement('canvas'), {width, height}).getContext('2d');
    const base = context();
    const circles = context();
    const grid = geometry.grid;
    base.fillStyle = 'white';
    base.fillRect(0, 0, width, height);
    base.strokeStyle = grid.color;
    base.globalAlpha = grid.opacity;
    base.lineWidth = grid.width;
    base.beginPath();
    base.moveTo(grid.xRange[0], grid.y);
    base.lineTo(grid.xRange[1], grid.y);
    base.moveTo(grid.x, grid.yRange[0]);
    base.lineTo(grid.x, grid.yRange[1]);
    base.stroke();
    const circle = (radius) => {
      circles.beginPath();
      circles.arc(...geometry.center, radius, 0, 2 * Math.PI);
    };
    circle(geometry.displayMeanRadius);
    circles.globalAlpha = geometry.fillOpacity;
    circles.fillStyle = geometry.fillColor;
    circles.fill();
    circles.globalAlpha = 1;
    circles.strokeStyle = geometry.meanColor;
    circles.lineWidth = geometry.meanWidth;
    circles.stroke();
    for (const {radius, color, width: strokeWidth} of geometry.displayRings) {
      circle(radius);
      circles.strokeStyle = color;
      circles.lineWidth = strokeWidth;
      circles.stroke();
    }
    soften(circles, width, height, geometry.softness);
    base.globalAlpha = geometry.opacity;
    base.drawImage(circles.canvas, 0, 0);

    // Assign every scoring pixel to its source pixel by center position.
    const source = base.getImageData(0, 0, width, height).data;
    const output = canvas.getContext('2d', {alpha: false});
    const expanded = output.createImageData(scoringSize, scoringSize);
    for (let y = 0; y < scoringSize; y++) {
      for (let x = 0; x < scoringSize; x++) {
        const input = (Math.floor((y + 0.5) * height / scoringSize) * width
            + Math.floor((x + 0.5) * width / scoringSize)) * 4;
        const offset = (y * scoringSize + x) * 4;
        for (let ch = 0; ch < 4; ch++) expanded.data[offset + ch] = source[input + ch];
      }
    }
    output.putImageData(expanded, 0, 0);
    canvas.dataset.geometry = JSON.stringify({
      view: '0 0 ' + geometry.frame.join(' '), mean: geometry.displayMeanRadius,
      ringRadii: geometry.displayRings.map(ring => ring.radius),
      ringPaint: geometry.displayRings.map(ring => [ring.color, ring.width]),
      grid: geometry.grid,
    });
  }

  const ScoredSerendipVisibleRadiusGlyph = {
    name: 'ScoredSerendipVisibleRadiusGlyph',
    props: ['geometry'],
    setup(props) {
      const canvas = Vue.ref();
      Vue.onMounted(() => paint(canvas.value, props.geometry));
      return () => Vue.h('canvas', {ref: canvas, width: scoringSize, height: scoringSize,
        'aria-label': 'Serendip topic statistics circle with three contours'});
    },
  };

  GlyphReference = {...GlyphReference, resolve(payload) {
    if (payload.design !== 'serendip-aggregate' || !payload.style.scoreVisibleRadii) return resolve(payload);
    const {style, record:{meanRadius, contourRadii}} = payload;
    if (!Number.isFinite(meanRadius) || meanRadius < 4 || meanRadius > 51.5
        || !Array.isArray(contourRadii) || contourRadii.length !== 3
        || contourRadii.some((r, i) => !Number.isFinite(r) || r < 2 || r > 52 || (i > 0 && r < contourRadii[i - 1]))) {
      throw Error('Radius out of range or invalid contour order');
    }
    const displayRings = style.displayRings.map((ring, index) => ({...ring, radius:contourRadii[index]}));
    return {component: ScoredSerendipVisibleRadiusGlyph, props:{geometry:{
      ...style, displayMeanRadius:meanRadius, displayRings,
    }}};
  }};
})();

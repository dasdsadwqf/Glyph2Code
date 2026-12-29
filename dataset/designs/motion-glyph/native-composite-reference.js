;(() => {
  const previous = GlyphReference.resolve;
  const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));
  const radians = value => value * Math.PI / 180;
  const hypot = Math.hypot;
  const wrap = degrees => (degrees + 540) % 360 - 180;

  // Gaussian edge coverage for the native capture's visibly softened strokes.
  function cdf(value) {
    const z = Math.abs(value) / Math.SQRT2;
    const t = 1 / (1 + 0.3275911 * z);
    const erf = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t
      - 0.284496736) * t + 0.254829592) * t) * Math.exp(-z * z);
    return (1 + Math.sign(value) * erf) / 2;
  }

  function palette(value, stops) {
    const index = clamp(value) * (stops.length - 1);
    const low = Math.floor(index);
    const high = Math.min(low + 1, stops.length - 1);
    return stops[low].map((channel, i) => channel + (stops[high][i] - channel) * (index - low));
  }

  function calibratedColor(value, stops, anchor, measured) {
    const base = palette(value, stops);
    if (anchor === null || measured === null) return base;
    const correction = Math.max(0, 1 - Math.abs(value - anchor) * (stops.length - 1));
    const baseline = palette(anchor, stops);
    return base.map((channel, i) => clamp(channel + correction * (measured[i] - baseline[i]), 0, 255));
  }

  function geometry(record, style) {
    const { shape, paint, observed, anchorColors, speedPalette, linkPalette } = style;
    const [cx, cy, radius, coreR, coreInk, ringAA, coreAA, angle, tip, shaft, halfWidth,
      arrowAA, ax, ay, bx, by, lineWidth, lineAA, outlineInk] = shape;
    const s = record.scale;
    const heading = angle + radians(record.direction - observed.direction);
    const forward = [Math.cos(heading), Math.sin(heading)];
    const side = [-forward[1], forward[0]];
    const position = (along, lateral) => [cx, cy].map((coordinate, i) =>
      coordinate + s * (along * forward[i] + lateral * side[i]));
    const arrow = [position(shaft, -halfWidth), position(tip, 0), position(shaft, halfWidth)];
    const endpoint = (actual, anchor, x, y) => [x, y].map((p, i) => {
      const center = [cx, cy][i];
      return center + s * (p - center + radius * (actual[i] - anchor[i]));
    });
    const line = record.line === null ? null : {
      from: endpoint(record.line.from, observed.line.from, ax, ay),
      to: endpoint(record.line.to, observed.line.to, bx, by),
      width: lineWidth * s,
      rgb: calibratedColor(record.line.strength, linkPalette, observed.line.strength, paint.line),
    };
    const bands = record.bands.flatMap((value, index) => value === null ? [] : [{
      index,
      radius: radius * s,
      rgb: calibratedColor(value, linkPalette, observed.bands[index], anchorColors[index]),
    }]);
    return { view: '0 0 44 48', center: [cx, cy], radius: radius * s, core: {
      radius: coreR * s,
      rgb: calibratedColor(record.speed, speedPalette, observed.speed, paint.core),
    }, bands, arrow, line, widths: [coreInk * s, ringAA, coreAA, arrowAA, lineAA, outlineInk * s] };
  }

  function triangleCoverage(x, y, points, width) {
    return points.reduce((opacity, a, i) => {
      const b = points[(i + 1) % points.length];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const distance = (dx * (y - a[1]) - dy * (x - a[0])) / hypot(dx, dy);
      return opacity * cdf(distance / width);
    }, 1);
  }

  function lineCoverage(x, y, line, softness) {
    if (line === null) return 0;
    const dx = line.to[0] - line.from[0], dy = line.to[1] - line.from[1];
    const offsetX = x - line.from[0], offsetY = y - line.from[1];
    const u = clamp((offsetX * dx + offsetY * dy) / (dx * dx + dy * dy));
    return cdf((line.width / 2 - hypot(offsetX - u * dx, offsetY - u * dy)) / softness);
  }

  function paintNative(canvas, g, colors) {
    const ctx = canvas.getContext('2d', {alpha: false});
    const image = ctx.createImageData(canvas.width, canvas.height);
    const [coreInk, ringAA, coreAA, arrowAA, lineAA, outerInk] = g.widths;
    const [cx, cy] = g.center;
    for (let row = 0; row < canvas.height; row += 1) {
      for (let col = 0; col < canvas.width; col += 1) {
        const x = col + .5, y = row + .5;
        const r = hypot(x - cx, y - cy);
        const angle = Math.atan2(y - cy, x - cx) * 180 / Math.PI;
        const sectors = [251, 251, 251].map((_, i) => colors.ringPaper[i]);
        const spread = 180 / Math.PI * ringAA / Math.max(r, 1);
        for (const sector of g.bands) {
          const phase = wrap(angle - (sector.index * 10 + 5));
          const coverage = cdf((phase + 5) / spread) - cdf((phase - 5) / spread);
          for (let i = 0; i < 3; i += 1) {
            sectors[i] += coverage * (sector.rgb[i] - colors.ringPaper[i]);
          }
        }
        const mix = (background, front, alpha) => background.map((v, i) => v + (front[i] - v) * alpha);
        const ringFill = cdf((g.radius - r) / ringAA);
        const ringStroke = cdf((g.radius + outerInk / 2 - r) / ringAA)
          - cdf((g.radius - outerInk / 2 - r) / ringAA);
        const coreFill = cdf((g.core.radius - r) / coreAA);
        const coreStroke = cdf((g.core.radius + coreInk / 2 - r) / coreAA)
          - cdf((g.core.radius - coreInk / 2 - r) / coreAA);
        let rgb = mix(colors.background, colors.arrow, triangleCoverage(x, y, g.arrow, arrowAA));
        rgb = mix(rgb, sectors, ringFill);
        rgb = mix(rgb, colors.outline, ringStroke);
        rgb = mix(rgb, g.core.rgb, coreFill);
        rgb = mix(rgb, colors.coreOutline, coreStroke);
        if (g.line !== null) rgb = mix(rgb, g.line.rgb, lineCoverage(x, y, g.line, lineAA));
        const index = 4 * (row * canvas.width + col);
        image.data.set([...rgb.map(Math.round), 255], index);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const ScoredMotionGlyph = Vue.defineComponent({
    __name: 'ScoredMotionGlyph',
    props: ['record', 'calibration'],
    setup(props) {
      const target = Vue.ref();
      Vue.onMounted(() => {
        const canvas = target.value;
        const g = geometry(props.record, props.calibration);
        paintNative(canvas, g, props.calibration.paint);
        canvas.dataset.geometry = JSON.stringify(g);
        canvas.dataset.nativeRendered = 'true';
      });
      return () => Vue.h('canvas', {
        ref: target, width: 44, height: 48, role: 'img', 'aria-label': 'MotionGlyph motion relationships',
        style: { display: 'block', width: '234.6666667px', height: '256px' },
      });
    },
  });
  GlyphReference = { ...GlyphReference, resolve(input) {
    if (input.design !== 'motion-glyph') return previous(input);
    return { component: ScoredMotionGlyph, props: { record: input.record, calibration: input.style.calibration } };
  } };
})();

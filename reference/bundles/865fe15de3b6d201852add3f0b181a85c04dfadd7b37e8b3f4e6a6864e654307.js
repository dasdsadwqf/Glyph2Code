(() => {
  // tools/glyph-review/glyph-reproduction/value-delta.ts
  function valueBar(value, baseline, scale) {
    const offset = value * scale;
    return { y: baseline - Math.max(0, offset), height: Math.abs(offset) };
  }
  function valueSlope(value, center, length) {
    const angle = value * Math.PI / 180;
    const dx = Math.cos(angle) * length / 2;
    const dy = Math.sin(angle) * length / 2;
    const [x, y] = center;
    return [x - dx, y + dy, x + dx, y - dy];
  }

  // experiments/glyph_benchmark_quality_20261208/value-delta/DirectDeltaReference.ts
  var component = Vue.defineComponent({
    name: "DirectDeltaReference",
    props: ["stimulus", "plates"],
    setup(props) {
      const filterId = Vue.useId();
      return () => {
        const { kind, start, end } = props.stimulus;
        const { h } = Vue;
        const delta = end - start;
        const plate = props.plates[kind];
        const [left, top, width, height] = plate.viewBox;
        const filter = h("filter", {
          id: filterId,
          filterUnits: "userSpaceOnUse",
          x: left - 3,
          y: top - 3,
          width: width + 6,
          height: height + 6,
          "color-interpolation-filters": "sRGB"
        }, [h("feGaussianBlur", { stdDeviation: plate.blurSigma })]);
        let mark;
        if (kind === "bar") {
          const barPlate = props.plates.bar;
          const bar = valueBar(delta, barPlate.baseline, barPlate.scale);
          mark = h("rect", { x: barPlate.left, y: bar.y, width: barPlate.width, height: bar.height, fill: plate.ink });
        } else {
          const slopePlate = props.plates.slope;
          const [x1, y1, x2, y2] = valueSlope(delta, slopePlate.center, slopePlate.length);
          mark = h("line", { x1, y1, x2, y2, stroke: plate.ink, "stroke-width": slopePlate.thickness });
        }
        return h("svg", { viewBox: plate.viewBox.join(" "), role: "img", "aria-label": "Signed delta" }, [
          h("defs", {}, [filter]),
          h("g", { filter: `url(#${filterId})` }, [mark])
        ]);
      };
    }
  });
  var reference = {
    resolve(payload) {
      if (payload.design !== "value-delta") throw new Error(`Unknown signed delta design ${payload.design}`);
      return { component, props: { stimulus: payload.record.stimulus, plates: payload.style.plates } };
    }
  };
  window.GlyphReference = reference;
})();

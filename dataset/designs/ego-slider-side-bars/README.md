# ego-slider-side-bars

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ego-slider-side-bars/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `ego-slider-side-bars` · **Catalog anchor** `f7833d0f256d-p006-929b465899:3`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 6, Fig. 5, panel a

**Drawing source**  [EgoSliderDesignGlyph.vue](../_shared/ego-slider-design/EgoSliderDesignGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "density": 1,
  "first": 19.588,
  "second": 49.533,
  "radius": 16.481,
  "alters": [
    37.40738888888888,
    13.795277777777775,
    23.796833333333336,
    25.000500000000002
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ego-slider-side-bars --example public.png
node evaluation/evaluate.mjs ego-slider-side-bars --reference target.png --index 0
~~~

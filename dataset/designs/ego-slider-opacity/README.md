# ego-slider-opacity

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ego-slider-opacity/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `ego-slider-opacity` · **Catalog anchor** `f7833d0f256d-p006-929b465899:1`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 6, Fig. 5, panel a

**Drawing source**  [EgoSliderDesignGlyph.vue](../_shared/ego-slider-design/EgoSliderDesignGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "density": 0.60611,
  "first": 16.136,
  "second": 30.167,
  "alters": [
    37.4075,
    13.79561111111111,
    23.796916666666664,
    24.999972222222222
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ego-slider-opacity --example public.png
node evaluation/evaluate.mjs ego-slider-opacity --reference target.png --index 0
~~~

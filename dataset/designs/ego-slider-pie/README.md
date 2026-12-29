# ego-slider-pie

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ego-slider-pie/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `ego-slider-pie` · **Catalog anchor** `f7833d0f256d-p005-a10fc0c40c:1`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 5, Fig. 4, panel a

**Drawing source**  [EgoSliderGlyph.vue](../_shared/ego-slider/EgoSliderGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "densityShade": 2,
  "firstExtent": 1.50357,
  "secondExtent": 1.12712,
  "alters": [
    35.35222222222222,
    11.178333333333333,
    25.05408333333333,
    28.415361111111107
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ego-slider-pie --example public.png
node evaluation/evaluate.mjs ego-slider-pie --reference target.png --index 0
~~~

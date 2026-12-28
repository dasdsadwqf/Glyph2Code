# ego-slider-bars

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ego-slider-bars/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `ego-slider-bars` · **Catalog anchor** `f7833d0f256d-p005-a10fc0c40c:4`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 5, Fig. 4b, panel b

**Drawing source**  [EgoSliderGlyph.vue](../_shared/ego-slider/EgoSliderGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "densityShade": 3,
  "firstExtent": 0.66453,
  "secondExtent": 0.55567,
  "alters": [
    0.67121,
    0.15889,
    0.39564,
    0.54388
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ego-slider-bars --example public.png
node evaluation/evaluate.mjs ego-slider-bars --reference target.png --index 0
~~~

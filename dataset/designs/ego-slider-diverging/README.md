# ego-slider-diverging

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ego-slider-diverging/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `ego-slider-diverging` · **Catalog anchor** `f7833d0f256d-p006-929b465899:2`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 6, Fig. 5, panel a

**Drawing source**  [EgoSliderDesignGlyph.vue](../_shared/ego-slider-design/EgoSliderDesignGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "density": 1,
  "first": 30.39948,
  "second": 16.528,
  "alters": [
    37.521,
    13.739722222222223,
    23.93375,
    24.805527777777776
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ego-slider-diverging --example public.png
node evaluation/evaluate.mjs ego-slider-diverging --reference target.png --index 0
~~~

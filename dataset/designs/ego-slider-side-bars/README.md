# ego-slider-side-bars

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ego-slider-side-bars` · **Catalog anchor** `f7833d0f256d-p006-929b465899:3`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 6, Fig. 5, panel a

**Drawing source**  [EgoSliderDesignGlyph.vue](../_shared/ego-slider-design/EgoSliderDesignGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ego-slider-side-bars --example public.png
node evaluation/evaluate.mjs ego-slider-side-bars --reference target.png --index 0
~~~

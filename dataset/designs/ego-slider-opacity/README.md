# ego-slider-opacity

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ego-slider-opacity` · **Catalog anchor** `f7833d0f256d-p006-929b465899:1`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 6, Fig. 5, panel a

**Drawing source**  [EgoSliderDesignGlyph.vue](../_shared/ego-slider-design/EgoSliderDesignGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ego-slider-opacity --example public.png
node evaluation/evaluate.mjs ego-slider-opacity --reference target.png --index 0
~~~

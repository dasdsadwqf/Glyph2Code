# ego-slider-hatch

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ego-slider-hatch/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `ego-slider-hatch` · **Catalog anchor** `f7833d0f256d-p006-929b465899:7`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 6, Fig. 5, panel b

**Drawing source**  [EgoSliderDesignGlyph.vue](../_shared/ego-slider-design/EgoSliderDesignGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "amount": 8.48356,
  "strength": 50.41376,
  "marks": 16
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ego-slider-hatch --example public.png
node evaluation/evaluate.mjs ego-slider-hatch --reference target.png --index 0
~~~

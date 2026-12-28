# ego-slider-band

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ego-slider-band/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `ego-slider-band` · **Catalog anchor** `f7833d0f256d-p005-a10fc0c40c:2`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 5, Fig. 4, panel a

**Drawing source**  [EgoSliderDesignGlyph.vue](../_shared/ego-slider-design/EgoSliderDesignGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "amount": 18.85625,
  "strength": -3
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ego-slider-band --example public.png
node evaluation/evaluate.mjs ego-slider-band --reference target.png --index 0
~~~

# ego-slider-band

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ego-slider-band` · **Catalog anchor** `f7833d0f256d-p005-a10fc0c40c:2`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 5, Fig. 4, panel a

**Drawing source**  [EgoSliderDesignGlyph.vue](../../glyphs/ego-slider-design/EgoSliderDesignGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "amount": 18.85625,
  "strength": -3
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ego-slider-band --example public.png
python evaluation/evaluate.py ego-slider-band --reference target.png --index 0
~~~

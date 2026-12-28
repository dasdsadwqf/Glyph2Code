# ego-slider-parallel

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ego-slider-parallel` · **Catalog anchor** `f7833d0f256d-p006-929b465899:10`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 6, Fig. 5, panel b

**Drawing source**  [EgoSliderDesignGlyph.vue](../../glyphs/ego-slider-design/EgoSliderDesignGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "shares": [
    4.53993,
    2.72396,
    2.72396
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ego-slider-parallel --example public.png
python evaluation/evaluate.py ego-slider-parallel --reference target.png --index 0
~~~

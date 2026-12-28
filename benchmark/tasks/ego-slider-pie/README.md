# ego-slider-pie

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ego-slider-pie` · **Anchor** `f7833d0f256d-p005-a10fc0c40c:1`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 5, Fig. 4, panel a

**Drawing source**  [EgoSliderGlyph.vue](../../../dataset/glyphs/ego-slider/EgoSliderGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ego-slider-pie --example public.png
python evaluation/evaluate.py ego-slider-pie --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/ego-slider-pie.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

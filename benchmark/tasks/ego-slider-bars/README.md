# ego-slider-bars

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ego-slider-bars` · **Anchor** `f7833d0f256d-p005-a10fc0c40c:4`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 5, Fig. 4b, panel b

**Drawing source**  [EgoSliderGlyph.vue](../../../dataset/glyphs/ego-slider/EgoSliderGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ego-slider-bars --example public.png
python evaluation/evaluate.py ego-slider-bars --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/ego-slider-bars.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

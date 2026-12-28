# ego-slider-diverging

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ego-slider-diverging` · **Anchor** `f7833d0f256d-p006-929b465899:2`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 6, Fig. 5, panel a

**Drawing source**  [EgoSliderDesignGlyph.vue](../../../dataset/glyphs/ego-slider-design/EgoSliderDesignGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ego-slider-diverging --example public.png
python evaluation/evaluate.py ego-slider-diverging --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/ego-slider-diverging.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

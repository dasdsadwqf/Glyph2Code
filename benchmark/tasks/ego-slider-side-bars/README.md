# ego-slider-side-bars

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ego-slider-side-bars` · **Anchor** `f7833d0f256d-p006-929b465899:3`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 6, Fig. 5, panel a

**Drawing source**  [EgoSliderDesignGlyph.vue](../../../dataset/glyphs/ego-slider-design/EgoSliderDesignGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ego-slider-side-bars --example public.png
python evaluation/evaluate.py ego-slider-side-bars --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/ego-slider-side-bars.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

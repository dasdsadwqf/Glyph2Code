# ego-slider-hatch

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ego-slider-hatch` · **Anchor** `f7833d0f256d-p006-929b465899:7`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 6, Fig. 5, panel b

**Drawing source**  [EgoSliderDesignGlyph.vue](../../../dataset/glyphs/ego-slider-design/EgoSliderDesignGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "amount": 8.48356,
  "strength": 50.41376,
  "marks": 16
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ego-slider-hatch --example public.png
python evaluation/evaluate.py ego-slider-hatch --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/ego-slider-hatch.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

# ego-slider-tilt

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ego-slider-tilt` · **Anchor** `f7833d0f256d-p006-929b465899:4`

egoSlider: Visual Analysis of Egocentric Network Evolution, p. 6, Fig. 5, panel b

**Drawing source**  [EgoSliderDesignGlyph.vue](../../../dataset/glyphs/ego-slider-design/EgoSliderDesignGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "amount": 4.47774,
  "strength": 13.60969
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ego-slider-tilt --example public.png
python evaluation/evaluate.py ego-slider-tilt --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/ego-slider-tilt.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

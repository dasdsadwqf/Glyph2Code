# perceptual-scalability-state

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `perceptual-scalability-state` · **Anchor** `a092e460ccf3-p003-f049cb8a37:1`

The Perceptual Scalability of Visualization, p. 3, Fig. 6, panel bars-3x3

**Drawing source**  [PerceptualScalabilityStateGlyph.vue](../../../dataset/glyphs/perceptual-scalability-state/PerceptualScalabilityStateGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "levels": [
    15,
    9,
    8,
    0,
    0,
    3,
    3,
    2,
    3
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py perceptual-scalability-state --example public.png
python evaluation/evaluate.py perceptual-scalability-state --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/perceptual-scalability-state.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

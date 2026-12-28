# nlc-comparison

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `nlc-comparison` · **Anchor** `7e83955a46d9-p003-6fb2d028ef:1`

Superellipsoid-based, Real Symmetric Traceless Tensor Glyphs Motivated by Nematic Liquid Crystal Alignment Visualization, p. 3, Fig. 3

**Drawing source**  [NlcComparisonGlyph.vue](../../../dataset/glyphs/nlc-comparison/NlcComparisonGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "shape": "cylinder",
  "axes": [
    0.16,
    0.4,
    0.92
  ],
  "basis": [
    [
      1,
      0,
      0
    ],
    [
      0,
      1,
      0
    ],
    [
      0,
      0,
      1
    ]
  ],
  "alpha": 1,
  "beta": 1,
  "empty": false
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py nlc-comparison --example public.png
python evaluation/evaluate.py nlc-comparison --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/nlc-comparison.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

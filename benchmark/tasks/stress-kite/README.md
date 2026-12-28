# stress-kite

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `stress-kite` · **Anchor** `902db045b9d2-p002-5ab30ee39b:2`

Glyph-Based Comparative Stress Tensor Visualization in Cerebral Aneurysms, p. 2, Fig. 1, panel c

**Drawing source**  [StressKiteGlyph.vue](../../../dataset/glyphs/stress-kite/StressKiteGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "inner": {
    "lengths": [
      174.08,
      37.8
    ],
    "angles": [
      30.44,
      131.45
    ]
  },
  "outer": {
    "lengths": [
      182.93,
      53.0
    ],
    "angles": [
      25.77,
      123.33
    ]
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py stress-kite --example public.png
python evaluation/evaluate.py stress-kite --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/stress-kite.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

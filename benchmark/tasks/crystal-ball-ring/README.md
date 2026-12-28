# crystal-ball-ring

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `crystal-ball-ring` · **Anchor** `4a32c239fda0-p001-07bf2884eb:1`

CrystalBall: A Visual Analytic System for Future Event Discovery and Analysis from Social Media Data, p. 1, Fig. 1, panel B

**Drawing source**  [ScopedCrystalBall.vue](../../../dataset/glyphs/crystal-ball-flower/ScopedCrystalBall.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "originDegrees": -90.0,
  "label": 16,
  "segments": [
    {
      "rank": 1,
      "arcWeight": 1.0
    }
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py crystal-ball-ring --example public.png
python evaluation/evaluate.py crystal-ball-ring --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/crystal-ball-ring.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

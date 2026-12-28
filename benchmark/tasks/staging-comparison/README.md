# staging-comparison

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `staging-comparison` · **Anchor** `9082b6073af1-p007-a9b13d708e:2`

Visual Verification of Cancer Staging for Therapy Decision Support, p. 7, Fig. 6, panel b

**Drawing source**  [StagingGlyph.vue](../../../dataset/glyphs/staging/StagingGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sectors": [
    {
      "state": "M0",
      "clinical": 1.0,
      "estimated": 0.871
    },
    {
      "state": "M1",
      "clinical": 0.0,
      "estimated": 0.129
    }
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py staging-comparison --example public.png
python evaluation/evaluate.py staging-comparison --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/staging-comparison.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

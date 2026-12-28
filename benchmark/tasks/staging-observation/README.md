# staging-observation

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `staging-observation` · **Anchor** `9082b6073af1-p007-ce8938478a:1`

Visual Verification of Cancer Staging for Therapy Decision Support, p. 7, Fig. 4

**Drawing source**  [StagingGlyph.vue](../../../dataset/glyphs/staging/StagingGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sectors": [
    {
      "state": "T0",
      "percent": 0
    },
    {
      "state": "Tis",
      "percent": 0
    },
    {
      "state": "T1",
      "percent": 0
    },
    {
      "state": "T1a",
      "percent": 0
    },
    {
      "state": "T1b",
      "percent": 0
    },
    {
      "state": "T2",
      "percent": 100
    },
    {
      "state": "T3",
      "percent": 0
    },
    {
      "state": "T4a",
      "percent": 0
    },
    {
      "state": "T4b",
      "percent": 0
    },
    {
      "state": "absurd",
      "percent": 0
    }
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py staging-observation --example public.png
python evaluation/evaluate.py staging-observation --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/staging-observation.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

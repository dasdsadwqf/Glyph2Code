# staging-prediction

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `staging-prediction` · **Anchor** `9082b6073af1-p007-d4bc568825:5`

Visual Verification of Cancer Staging for Therapy Decision Support, p. 7, Fig. 5

**Drawing source**  [StagingGlyph.vue](../../../dataset/glyphs/staging/StagingGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sectors": [
    {
      "percent": 0.9
    },
    {
      "percent": 59.6
    },
    {
      "percent": 39.5
    }
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py staging-prediction --example public.png
python evaluation/evaluate.py staging-prediction --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/staging-prediction.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

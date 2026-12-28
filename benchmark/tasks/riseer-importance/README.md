# riseer-importance

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `riseer-importance` · **Anchor** `d7b8f5a8cb10-p005-661d0285d9:1`

RISeer: Inspecting the Status and Dynamics of Regional Industrial Structure via Visual Analytics, p. 5, Fig. 2

**Drawing source**  [RiSeerImportanceGlyph.vue](../../../dataset/glyphs/ri-seer-importance/RiSeerImportanceGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "predictionY": 69.52987012987013,
    "actualY": 35.54031209362809,
    "features": {
      "year": -18.03026333989908,
      "month": -17.85349605225301,
      "classification": -18.03026333989908,
      "enterprise-state": 17.85349605225301,
      "enterprise-property": 17.85349605225301,
      "registered-capital": 17.85349605225301,
      "credit-rating": 17.85349605225301
    }
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py riseer-importance --example public.png
python evaluation/evaluate.py riseer-importance --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/riseer-importance.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

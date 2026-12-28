# prediction-rings

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `prediction-rings` · **Anchor** `14bb89116ad2-p008-f80d48fe0f:1`

Survey on Visual Analysis of Event Sequence Data, p. 8, Fig. 4, panel a

**Drawing source**  [PredictionRingsGlyph.vue](../../../dataset/glyphs/prediction-rings/PredictionRingsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "groupId": "测试群组",
    "records": [
      {
        "id": "测试1",
        "probabilities": [
          {
            "event": "read-email",
            "probability": 0.472
          },
          {
            "event": "meeting",
            "probability": 0.28
          },
          {
            "event": "view-task",
            "probability": 0.248
          }
        ]
      }
    ]
  },
  "context": {
    "parameters": {
      "categoryOrder": [
        "read-email",
        "meeting",
        "view-task"
      ],
      "categoryColors": {
        "read-email": "#4393c3",
        "meeting": "#d97f51",
        "view-task": "#8ba765"
      },
      "maxAlternativeLevels": 0,
      "probabilityThreshold": 0.09,
      "grayRange": [
        "#f1f1f1",
        "#303030"
      ]
    }
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py prediction-rings --example public.png
python evaluation/evaluate.py prediction-rings --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/prediction-rings.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

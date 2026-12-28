# prediction-rings

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/prediction-rings/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `prediction-rings` · **Catalog anchor** `14bb89116ad2-p008-f80d48fe0f:1`

Survey on Visual Analysis of Event Sequence Data, p. 8, Fig. 4, panel a

**Drawing source**  [PredictionRingsGlyph.vue](PredictionRingsGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs prediction-rings --example public.png
node evaluation/evaluate.mjs prediction-rings --reference target.png --index 0
~~~

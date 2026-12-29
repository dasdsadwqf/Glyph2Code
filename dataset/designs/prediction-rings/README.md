# prediction-rings

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/prediction-rings/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `prediction-rings` · **Catalog anchor** `14bb89116ad2-p008-f80d48fe0f:1`

Survey on Visual Analysis of Event Sequence Data, p. 8, Fig. 4, panel a

**Drawing source**  [PredictionRingsGlyph.vue](PredictionRingsGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "record": {
    "groupId": "Test group",
    "records": [
      {
        "id": "Test 1",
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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs prediction-rings --example public.png
node evaluation/evaluate.mjs prediction-rings --reference target.png --index 0
~~~

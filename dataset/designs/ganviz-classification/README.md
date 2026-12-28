# ganviz-classification

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ganviz-classification` · **Catalog anchor** `3389217f7554-p006-46ef1ea074:1`

&lt;italic&gt;GANViz&lt;/italic&gt;: A Visual Analytics Approach to Understand the Adversarial Game, p. 6, Fig. 7, panel left

**Drawing source**  [GanvizGlyph.vue](GanvizGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "groupId": "synthetic",
    "samples": [
      {
        "id": "a",
        "truth": "real",
        "prediction": null,
        "realProbability": 0.8,
        "pixels": null
      },
      {
        "id": "b",
        "truth": "real",
        "prediction": null,
        "realProbability": 0.6,
        "pixels": null
      },
      {
        "id": "c",
        "truth": "real",
        "prediction": null,
        "realProbability": 0.55,
        "pixels": null
      },
      {
        "id": "d",
        "truth": "fake",
        "prediction": null,
        "realProbability": 0.4,
        "pixels": null
      }
    ]
  },
  "context": {
    "mode": "legend",
    "parameters": {
      "predictionMode": "score",
      "threshold": 0.5,
      "category": "TP"
    }
  }
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ganviz-classification --example public.png
node evaluation/evaluate.mjs ganviz-classification --reference target.png --index 0
~~~

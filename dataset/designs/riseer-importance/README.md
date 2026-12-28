# riseer-importance

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/riseer-importance/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `riseer-importance` · **Catalog anchor** `d7b8f5a8cb10-p005-661d0285d9:1`

RISeer: Inspecting the Status and Dynamics of Regional Industrial Structure via Visual Analytics, p. 5, Fig. 2

**Drawing source**  [RiSeerImportanceGlyph.vue](RiSeerImportanceGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs riseer-importance --example public.png
node evaluation/evaluate.mjs riseer-importance --reference target.png --index 0
~~~

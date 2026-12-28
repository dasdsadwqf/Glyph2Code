# dfseer-circle

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dfseer-circle/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `dfseer-circle` · **Catalog anchor** `706b0c694b58-p005-027be79deb:1`

DFSeer: A Visual Analytics Approach to Facilitate Model Selection for Demand Forecasting, p. 5, Fig. 2, panel c2

**Drawing source**  [DFSeerGlyph.vue](../_shared/df-seer/DFSeerGlyph.vue) · [fixed-density-reference.js](../_shared/df-seer/fixed-density-reference.js)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "models": [
    {
      "id": "model-1",
      "type": "unidentified",
      "accuracy": 0.515130299440762,
      "variance": 0.0239255051535871
    },
    {
      "id": "model-2",
      "type": "myarimax",
      "accuracy": 0.4672967716355485,
      "variance": 0.06629405551586896
    },
    {
      "id": "model-3",
      "type": "extra",
      "accuracy": 0.4231427459691975,
      "variance": 0.003516767017042555
    },
    {
      "id": "model-4",
      "type": "unidentified",
      "accuracy": 0.3863477245805716,
      "variance": 0.005087822737013981
    },
    {
      "id": "model-5",
      "type": "unidentified",
      "accuracy": 0.3863477245805716,
      "variance": 0.04687690580671497
    }
  ],
  "density": {
    "amplitudes": [
      0,
      0.290623456105059,
      0.9290623456105059,
      1.0,
      0.8581246912210118,
      0.6453117280525295,
      0.3615611104945531,
      0.3615611104945531,
      0.3615611104945531,
      0.3615611104945531,
      0.290623456105059,
      0.1487481473260708,
      0
    ]
  }
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dfseer-circle --example public.png
node evaluation/evaluate.mjs dfseer-circle --reference target.png --index 0
~~~

# tpflow-ring

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tpflow-ring/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `tpflow-ring` · **Catalog anchor** `e83d069e8e69-p005-4de3c34869:1`

TPFlow: Progressive Partition and Multidimensional Pattern Extraction for Large-Scale Spatio-Temporal Data Analysis, p. 5, Fig. 4

**Drawing source**  [TpflowRingGlyph.vue](TpflowRingGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "UNSEEN",
    "magnitude": 15.52782082530879,
    "parts": [
      {
        "id": "B",
        "weight": 7.851947227225919,
        "color": "#70b69e",
        "normalizedDeviations": [
          0.37086734261599097,
          -0.07359017248169808,
          0.2785701418337898,
          0.35785355377767725,
          0.12856404064940619,
          0.15506214839044197,
          null,
          0.7144824021587941,
          0.97207731477909,
          0.8545265742008148,
          -0.9165476514420803,
          -0.5768433717438,
          0.5177361110301364,
          -0.5258318490804441,
          0.6987986453345463,
          0.6348770880417944
        ]
      }
    ]
  },
  "context": {}
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tpflow-ring --example public.png
node evaluation/evaluate.mjs tpflow-ring --reference target.png --index 0
~~~

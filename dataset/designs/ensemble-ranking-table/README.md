# ensemble-ranking-table

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ensemble-ranking-table/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `ensemble-ranking-table` · **Catalog anchor** `e53f4a04ab2d-p007-aa591418e3:7`

EnsembleLens: Ensemble-based Visual Exploration of Anomaly Detection Algorithms with Multidimensional Data, p. 7, Fig. 6, panel b

**Drawing source**  [PublishedEnsembleTableGlyph.vue](PublishedEnsembleTableGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "widths": [
    52,
    39,
    61,
    46
  ],
  "tones": [
    -0.6625,
    -0.5088,
    0.69,
    0.25
  ],
  "height": 24,
  "score": 0.91
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ensemble-ranking-table --example public.png
node evaluation/evaluate.mjs ensemble-ranking-table --reference target.png --index 0
~~~

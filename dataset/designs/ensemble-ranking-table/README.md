# ensemble-ranking-table

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ensemble-ranking-table/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `ensemble-ranking-table` · **Catalog anchor** `e53f4a04ab2d-p007-aa591418e3:7`

EnsembleLens: Ensemble-based Visual Exploration of Anomaly Detection Algorithms with Multidimensional Data, p. 7, Fig. 6, panel b

**Drawing source**  [PublishedEnsembleTableGlyph.vue](PublishedEnsembleTableGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ensemble-ranking-table --example public.png
node evaluation/evaluate.mjs ensemble-ranking-table --reference target.png --index 0
~~~

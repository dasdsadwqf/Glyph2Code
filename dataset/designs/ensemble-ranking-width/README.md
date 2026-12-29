# ensemble-ranking-width

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ensemble-ranking-width/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `ensemble-ranking-width` · **Catalog anchor** `e53f4a04ab2d-p007-aa591418e3:13`

EnsembleLens: Ensemble-based Visual Exploration of Anomaly Detection Algorithms with Multidimensional Data, p. 7, Fig. 6, panel c

**Drawing source**  [EnsembleRankingGlyph.vue](../_shared/ensemble-ranking/EnsembleRankingGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "attributes": [
    -0.6625,
    -0.5088,
    0.6487,
    0.25
  ],
  "height": 23.0,
  "score": 0.91
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ensemble-ranking-width --example public.png
node evaluation/evaluate.mjs ensemble-ranking-width --reference target.png --index 0
~~~

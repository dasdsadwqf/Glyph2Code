# ensemble-ranking-gap

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ensemble-ranking-gap` · **Catalog anchor** `e53f4a04ab2d-p007-aa591418e3:1`

EnsembleLens: Ensemble-based Visual Exploration of Anomaly Detection Algorithms with Multidimensional Data, p. 7, Fig. 6, panel a

**Drawing source**  [EnsembleRankingGlyph.vue](../_shared/ensemble-ranking/EnsembleRankingGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "attributes": [
    -0.6625,
    -0.5088,
    0.6562,
    0.25
  ],
  "height": 24.0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ensemble-ranking-gap --example public.png
node evaluation/evaluate.mjs ensemble-ranking-gap --reference target.png --index 0
~~~

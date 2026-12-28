# ensemble-component

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ensemble-component` · **Catalog anchor** `e53f4a04ab2d-p006-008c3483b7:1`

EnsembleLens: Ensemble-based Visual Exploration of Anomaly Detection Algorithms with Multidimensional Data, p. 6, Fig. 5

**Drawing source**  [EnsembleCorrelationGlyph.vue](../_shared/ensemble-correlation/EnsembleCorrelationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "label": "C1",
  "weightTone": 0.05882
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ensemble-component --example public.png
node evaluation/evaluate.mjs ensemble-component --reference target.png --index 0
~~~

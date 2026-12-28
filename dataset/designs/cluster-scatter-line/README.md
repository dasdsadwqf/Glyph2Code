# cluster-scatter-line

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cluster-scatter-line` · **Catalog anchor** `ed7d039a1adf-p007-9bc6b6c06f:4`

Cluster-Based Visual Abstraction for Multivariate Scatterplots, p. 7, Fig. 6, panel d

**Drawing source**  [ClusterScatterGlyph.vue](../_shared/cluster-scatter/ClusterScatterGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "departures": [
    0.0193,
    0.2454,
    0.0296,
    0.0375,
    -0.0778,
    -0.1494,
    0.0188,
    0.0514
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cluster-scatter-line --example public.png
node evaluation/evaluate.mjs cluster-scatter-line --reference target.png --index 0
~~~

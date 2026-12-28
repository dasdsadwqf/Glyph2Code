# cluster-scatter-columns

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cluster-scatter-columns` · **Catalog anchor** `ed7d039a1adf-p007-9bc6b6c06f:1`

Cluster-Based Visual Abstraction for Multivariate Scatterplots, p. 7, Fig. 6, panel a

**Drawing source**  [ClusterScatterGlyph.vue](../_shared/cluster-scatter/ClusterScatterGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "means": [
    0.5477,
    0.6222,
    0.6081,
    0.5413,
    0.6254,
    0.6436,
    0.5659,
    0.6906
  ],
  "deviations": [
    0.3097,
    0.1736,
    0.2236,
    0.118,
    0.1397,
    0.3018,
    0.344,
    0.191
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cluster-scatter-columns --example public.png
node evaluation/evaluate.mjs cluster-scatter-columns --reference target.png --index 0
~~~

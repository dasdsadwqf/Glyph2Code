# cluster-scatter-z

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cluster-scatter-z` · **Catalog anchor** `ed7d039a1adf-p005-46f5db1d4e:2`

Cluster-Based Visual Abstraction for Multivariate Scatterplots, p. 5, Fig. 3, panel b

**Drawing source**  [ClusterScatterGlyph.vue](../_shared/cluster-scatter/ClusterScatterGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "departures": [
    0.029,
    0.2486,
    0.0254,
    0.0437,
    -0.0724,
    -0.1505,
    0.0,
    0.0545
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cluster-scatter-z --example public.png
node evaluation/evaluate.mjs cluster-scatter-z --reference target.png --index 0
~~~

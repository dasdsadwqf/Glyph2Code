# cluster-scatter-z

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/cluster-scatter-z/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `cluster-scatter-z` · **Catalog anchor** `ed7d039a1adf-p005-46f5db1d4e:2`

Cluster-Based Visual Abstraction for Multivariate Scatterplots, p. 5, Fig. 3, panel b

**Drawing source**  [ClusterScatterGlyph.vue](../_shared/cluster-scatter/ClusterScatterGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cluster-scatter-z --example public.png
node evaluation/evaluate.mjs cluster-scatter-z --reference target.png --index 0
~~~

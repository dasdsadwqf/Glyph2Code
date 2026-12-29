# cluster-scatter-bars

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/cluster-scatter-bars/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `cluster-scatter-bars` · **Catalog anchor** `ed7d039a1adf-p007-9bc6b6c06f:3`

Cluster-Based Visual Abstraction for Multivariate Scatterplots, p. 7, Fig. 6, panel c

**Drawing source**  [ClusterScatterGlyph.vue](../_shared/cluster-scatter/ClusterScatterGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "departures": [
    0.0331,
    0.2517,
    0.0312,
    0.0408,
    -0.0769,
    -0.153,
    0.025,
    0.0528
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cluster-scatter-bars --example public.png
node evaluation/evaluate.mjs cluster-scatter-bars --reference target.png --index 0
~~~

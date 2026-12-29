# cluster-scatter-radar

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/cluster-scatter-radar/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `cluster-scatter-radar` · **Catalog anchor** `ed7d039a1adf-p003-73769d4da9:1`

Cluster-Based Visual Abstraction for Multivariate Scatterplots, p. 3, Fig. 2, panel c, workflow data abstraction 1 crop

**Drawing source**  [ClusterScatterGlyph.vue](../_shared/cluster-scatter/ClusterScatterGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "means": [
    0.5248,
    0.3168,
    0.6464,
    0.5792,
    0.272,
    0.5984,
    0.3328,
    0.5152,
    0.656,
    0.4288,
    0.4864,
    0.4864,
    0.3008,
    0.3712
  ],
  "deviations": [
    0.0,
    0.1344,
    0.1248,
    0.2,
    0.0816,
    0.2128,
    0.2,
    0.1424,
    0.1792,
    0.2688,
    0.1488,
    0.1616,
    0.2,
    0.1888
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cluster-scatter-radar --example public.png
node evaluation/evaluate.mjs cluster-scatter-radar --reference target.png --index 0
~~~

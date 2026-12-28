# cluster-scatter-radar

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/cluster-scatter-radar/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `cluster-scatter-radar` · **Catalog anchor** `ed7d039a1adf-p003-73769d4da9:1`

Cluster-Based Visual Abstraction for Multivariate Scatterplots, p. 3, Fig. 2, panel c，流程图数据抽象结果第 1 窗

**Drawing source**  [ClusterScatterGlyph.vue](../_shared/cluster-scatter/ClusterScatterGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cluster-scatter-radar --example public.png
node evaluation/evaluate.mjs cluster-scatter-radar --reference target.png --index 0
~~~

# cluster-scatter-line

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/cluster-scatter-line/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `cluster-scatter-line` · **Catalog anchor** `ed7d039a1adf-p007-9bc6b6c06f:4`

Cluster-Based Visual Abstraction for Multivariate Scatterplots, p. 7, Fig. 6, panel d

**Drawing source**  [ClusterScatterGlyph.vue](../_shared/cluster-scatter/ClusterScatterGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cluster-scatter-line --example public.png
node evaluation/evaluate.mjs cluster-scatter-line --reference target.png --index 0
~~~

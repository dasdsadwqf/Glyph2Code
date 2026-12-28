# cluster-scatter-wave

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/cluster-scatter-wave/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `cluster-scatter-wave` · **Catalog anchor** `ed7d039a1adf-p007-9bc6b6c06f:5`

Cluster-Based Visual Abstraction for Multivariate Scatterplots, p. 7, Fig. 6, panel e

**Drawing source**  [ClusterScatterGlyph.vue](../_shared/cluster-scatter/ClusterScatterGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "departures": [
    0.0,
    0.0048,
    0.0139,
    0.0331,
    0.0975,
    0.199,
    0.2517,
    0.1953,
    0.0902,
    0.0312,
    0.027,
    0.0372,
    0.0408,
    0.0174,
    -0.0292,
    -0.0769,
    -0.1129,
    -0.1426,
    -0.153,
    -0.0785,
    0.0091,
    0.0249,
    0.039,
    0.0516,
    0.0528
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cluster-scatter-wave --example public.png
node evaluation/evaluate.mjs cluster-scatter-wave --reference target.png --index 0
~~~

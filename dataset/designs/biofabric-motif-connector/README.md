# biofabric-motif-connector

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/biofabric-motif-connector/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `biofabric-motif-connector` · **Catalog anchor** `6c6cebf05c99-p001-21a8659677:5`

Motif Simplification for BioFabric Network Visualizations: Improving Pattern Recognition and Interpretation, p. 1, Fig. 1, panel BioFabric simplification

**Drawing source**  [BioFabricMotifGlyph.vue](../_shared/bio-fabric-motif/BioFabricMotifGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "spanNodes": [
    {
      "x": 5.077188110351585,
      "fraction": 0.31834996583338077
    },
    {
      "x": 11.822381591796898,
      "fraction": 0.6790754370480041
    }
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs biofabric-motif-connector --example public.png
node evaluation/evaluate.mjs biofabric-motif-connector --reference target.png --index 0
~~~

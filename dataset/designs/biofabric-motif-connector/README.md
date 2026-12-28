# biofabric-motif-connector

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `biofabric-motif-connector` · **Catalog anchor** `6c6cebf05c99-p001-21a8659677:5`

Motif Simplification for BioFabric Network Visualizations: Improving Pattern Recognition and Interpretation, p. 1, Fig. 1, panel BioFabric simplification

**Drawing source**  [BioFabricMotifGlyph.vue](../_shared/bio-fabric-motif/BioFabricMotifGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs biofabric-motif-connector --example public.png
node evaluation/evaluate.mjs biofabric-motif-connector --reference target.png --index 0
~~~

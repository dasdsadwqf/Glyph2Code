# biofabric-motif-path

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `biofabric-motif-path` · **Catalog anchor** `6c6cebf05c99-p001-21a8659677:7`

Motif Simplification for BioFabric Network Visualizations: Improving Pattern Recognition and Interpretation, p. 1, Fig. 1, panel BioFabric simplification

**Drawing source**  [BioFabricMotifGlyph.vue](../_shared/bio-fabric-motif/BioFabricMotifGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "nodes": 4
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs biofabric-motif-path --example public.png
node evaluation/evaluate.mjs biofabric-motif-path --reference target.png --index 0
~~~

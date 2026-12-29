# biofabric-motif-clique

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/biofabric-motif-clique/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `biofabric-motif-clique` · **Catalog anchor** `6c6cebf05c99-p004-3cec81283b:3`

Motif Simplification for BioFabric Network Visualizations: Improving Pattern Recognition and Interpretation, p. 4, Fig. 6, panel simplified

**Drawing source**  [BioFabricMotifGlyph.vue](../_shared/bio-fabric-motif/BioFabricMotifGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "nodes": 5,
  "edgeCount": 10,
  "square": false
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs biofabric-motif-clique --example public.png
node evaluation/evaluate.mjs biofabric-motif-clique --reference target.png --index 0
~~~

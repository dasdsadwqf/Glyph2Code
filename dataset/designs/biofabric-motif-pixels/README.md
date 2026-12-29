# biofabric-motif-pixels

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/biofabric-motif-pixels/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `biofabric-motif-pixels` · **Catalog anchor** `6c6cebf05c99-p005-405b3cf494:2`

Motif Simplification for BioFabric Network Visualizations: Improving Pattern Recognition and Interpretation, p. 5, Fig. 9, panel pixel

**Drawing source**  [BioFabricMotifGlyph.vue](../_shared/bio-fabric-motif/BioFabricMotifGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{"values":[[1.0,0.0,0.0,0.0,0.0,0.16666666666666666,0.16666666666666666],[0.5,0.16666666666666666,0.16666666666666666,0.16666666666666666,0.16666666666666666,0.16666666666666666,0.16666666666666666],[0.3333333333333333,0.5,0.3333333333333333,0.0,0.0,0.0,0.16666666666666666],[0.3333333333333333,0.16666666666666666,0.16666666666666666,0.16666666666666666,0.16666666666666666,0.16666666666666666,0.8333333333333334],[0.3333333333333333,0.16666666666666666,0.16666666666666666,0.16666666666666666,0.16666666666666666,0.6666666666666666,0.5],[0.16666666666666666,0.16666666666666666,0.16666666666666666,0.16666666666666666,0.16666666666666666,0.3333333333333333,1.0],[0.16666666666666666,0.16666666666666666,0.16666666666666666,0.16666666666666666,0.16666666666666666,0.16666666666666666,0.3333333333333333],[0.0,0.0,0.0,0.0,0.0,0.0,0.0]]}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs biofabric-motif-pixels --example public.png
node evaluation/evaluate.mjs biofabric-motif-pixels --reference target.png --index 0
~~~

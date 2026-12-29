# vismop-distribution

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/vismop-distribution/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `vismop-distribution` · **Catalog anchor** `86da901dba23-p006-4995d43489:1`

visMOP - A Visual Analytics Approach for Multi-omics Pathways, p. 6, Fig. 4

**Drawing source**  [VisMopGlyph.vue](../_shared/vis-mop/VisMopGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{"omics":[{"values":[-1.0,-1.0,-1.0,-0.919,-0.492,-0.429,-0.315,-0.296,-0.292,-0.237,-0.215,0.045,0.045,0.167,0.182,0.202,0.279,0.296,0.326,0.412,0.551,0.664,0.754,1.0,1.0,1.0],"unmeasured":6},{"values":[-1.0,-1.0,-0.776,-0.697,-0.42,-0.318,-0.082,-0.038,0.014,0.036,0.241,0.373,0.93],"unmeasured":19},{"values":[0.061,0.536],"unmeasured":52}]}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs vismop-distribution --example public.png
node evaluation/evaluate.mjs vismop-distribution --reference target.png --index 0
~~~

# texture-line

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `texture-line` · **Catalog anchor** `ff0d467737ad-p003-53ed3e513e:3`

Design Characterization for Black-and-White Textures in Visualization, p. 3, Fig. Table 1

**Drawing source**  [TextureTableGlyph.vue](../_shared/texture-table/TextureTableGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"data":{"mode":"lines","frame":[20,20],"background":"#ffffff","families":[{"angle":0,"spacing":1.07,"phase":5.55,"width":0.48,"color":"#231f20","lines":[{"drift":0,"segments":[[4.25,15.8,0,1]],"wobble":[0,0,0],"opacity":1},{"drift":0,"segments":[[4.25,15.8,0,1]],"wobble":[0,0,0],"opacity":1},{"drift":0,"segments":[[4.25,15.8,0,1]],"wobble":[0,0,0],"opacity":1},{"drift":0,"segments":[[4.25,15.8,0,1]],"wobble":[0,0,0],"opacity":1},{"drift":0,"segments":[[4.25,15.8,0,1]],"wobble":[0,0,0],"opacity":1},{"drift":0,"segments":[[4.25,15.8,0,1]],"wobble":[0,0,0],"opacity":1},{"drift":0,"segments":[[4.25,15.8,0,1]],"wobble":[0,0,0],"opacity":1},{"drift":0,"segments":[[4.25,15.8,0,1]],"wobble":[0,0,0],"opacity":1}]}]},"variation":0}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs texture-line --example public.png
node evaluation/evaluate.mjs texture-line --reference target.png --index 0
~~~

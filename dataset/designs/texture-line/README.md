# texture-line

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/texture-line/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `texture-line` · **Catalog anchor** `ff0d467737ad-p003-53ed3e513e:3`

Design Characterization for Black-and-White Textures in Visualization, p. 3, Fig. Table 1

**Drawing source**  [TextureTableGlyph.vue](../_shared/texture-table/TextureTableGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"data":{"mode":"lines","frame":[20,20],"background":"#ffffff","families":[{"angle":0,"spacing":1.07,"phase":5.55,"width":0.48,"color":"#231f20","lines":[{"drift":0,"segments":[[4.25,15.8,0,1]],"wobble":[0,0,0],"opacity":1},{"drift":0,"segments":[[4.25,15.8,0,1]],"wobble":[0,0,0],"opacity":1},{"drift":0,"segments":[[4.25,15.8,0,1]],"wobble":[0,0,0],"opacity":1},{"drift":0,"segments":[[4.25,15.8,0,1]],"wobble":[0,0,0],"opacity":1},{"drift":0,"segments":[[4.25,15.8,0,1]],"wobble":[0,0,0],"opacity":1},{"drift":0,"segments":[[4.25,15.8,0,1]],"wobble":[0,0,0],"opacity":1},{"drift":0,"segments":[[4.25,15.8,0,1]],"wobble":[0,0,0],"opacity":1},{"drift":0,"segments":[[4.25,15.8,0,1]],"wobble":[0,0,0],"opacity":1}]}]},"variation":0}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs texture-line --example public.png
node evaluation/evaluate.mjs texture-line --reference target.png --index 0
~~~

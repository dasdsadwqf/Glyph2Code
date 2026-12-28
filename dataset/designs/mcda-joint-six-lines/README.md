# mcda-joint-six-lines

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/mcda-joint-six-lines/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `mcda-joint-six-lines` · **Catalog anchor** `f808b556a873-p011-140db96b6b:1`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 11, Fig. 表 II, panel J1

**Drawing source**  [McdaRotationGlyph.vue](../_shared/mcda-rotation/McdaRotationGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"readings":[{"range":[-0.855,-0.39833],"normal":[-0.79833,-0.74],"sample":-0.78667},{"range":[-0.05667,0.17167],"normal":[-0.05667,-0.02667],"sample":0.0},{"range":[-0.51333,0.0],"normal":[-0.34167,-0.22667],"sample":-0.17},{"range":[-0.25667,0.0],"normal":[-0.19833,-0.14167],"sample":-0.17},{"range":[-0.51333,0.0],"normal":[-0.42833,-0.22667],"sample":-0.4},{"range":[-0.51333,0.17167],"normal":[-0.34167,-0.22667],"sample":-0.34167}],"jointSlot":0}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs mcda-joint-six-lines --example public.png
node evaluation/evaluate.mjs mcda-joint-six-lines --reference target.png --index 0
~~~

# mcda-joint-three-lines

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/mcda-joint-three-lines/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `mcda-joint-three-lines` · **Catalog anchor** `f808b556a873-p011-140db96b6b:2`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 11, Fig. 表 II, panel J2

**Drawing source**  [McdaRotationGlyph.vue](../_shared/mcda-rotation/McdaRotationGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"readings":[{"range":[0.46481,0.99815],"normal":[0.86481,0.93333],"sample":0.91667},{"range":[-0.06667,0.19815],"normal":[-0.06667,-0.03333],"sample":0.0},{"range":[0.0,0.6],"normal":[0.26481,0.4],"sample":0.2},{"range":[-0.3,0.0],"normal":[-0.23519,-0.16667],"sample":-0.2},{"range":[0.0,0.6],"normal":[0.26481,0.5],"sample":0.46667},{"range":[-0.6,0.2],"normal":[-0.4,-0.26667],"sample":-0.4}],"jointSlot":0}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs mcda-joint-three-lines --example public.png
node evaluation/evaluate.mjs mcda-joint-three-lines --reference target.png --index 0
~~~

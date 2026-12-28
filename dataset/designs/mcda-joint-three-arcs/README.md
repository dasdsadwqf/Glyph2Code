# mcda-joint-three-arcs

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/mcda-joint-three-arcs/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `mcda-joint-three-arcs` · **Catalog anchor** `f808b556a873-p011-140db96b6b:3`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 11, Fig. 表 II, panel J3

**Drawing source**  [McdaRotationGlyph.vue](../_shared/mcda-rotation/McdaRotationGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"readings":[{"range":[-19.961,59.949],"normal":[39.215,49.756],"sample":48.081},{"range":[-99.877,-59.992],"normal":[-99.849,-94.742],"sample":-90.0},{"range":[-90.0,0.0],"normal":[-50.285,-30.052],"sample":-60.036},{"range":[-134.621,-90.0],"normal":[-123.739,-115.247],"sample":-119.941},{"range":[-60.493,0.0],"normal":[-49.857,-16.803],"sample":-19.891},{"range":[-180.0,-90.0],"normal":[-148.99,-130.283],"sample":-149.494}],"jointSlot":0}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs mcda-joint-three-arcs --example public.png
node evaluation/evaluate.mjs mcda-joint-three-arcs --reference target.png --index 0
~~~

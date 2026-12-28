# mcda-joint-projected-arcs

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/mcda-joint-projected-arcs/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `mcda-joint-projected-arcs` · **Catalog anchor** `f808b556a873-p011-140db96b6b:4`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 11, Fig. 表 II, panel J4

**Drawing source**  [McdaRotationGlyph.vue](../_shared/mcda-rotation/McdaRotationGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"readings":[{"range":[-110.051,-28.516],"normal":[-53.996,-43.956],"sample":-43.783},{"range":[-188.629,-109.123],"normal":[-171.449,-151.108],"sample":-179.293},{"range":[180.0,270.169],"normal":[220.942,240.534],"sample":210.195},{"range":[135.207,180.0],"normal":[145.914,154.945],"sample":149.927},{"range":[0.0,85.536],"normal":[35.854,68.651],"sample":66.438},{"range":[-88.101,30.461],"normal":[-60.067,-41.216],"sample":-56.783}],"jointSlot":0}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs mcda-joint-projected-arcs --example public.png
node evaluation/evaluate.mjs mcda-joint-projected-arcs --reference target.png --index 0
~~~

# mcda-joint-pie-arcs

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/mcda-joint-pie-arcs/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `mcda-joint-pie-arcs` · **Catalog anchor** `f808b556a873-p011-140db96b6b:5`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 11, Fig. table II, panel J5

**Drawing source**  [McdaRotationGlyph.vue](../_shared/mcda-rotation/McdaRotationGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{"readings":[{"range":[-17.2,50.8],"normal":[-9.2,0.0],"sample":110.0},{"range":[84.8,119.0],"normal":[115.2,118.6],"sample":null},{"range":[-85.3,-17.2],"normal":[-55.2,-40.0],"sample":-85.0},{"range":[-119.0,-85.3],"normal":[-111.0,-104.0],"sample":null},{"range":[119.0,179.8],"normal":[129.2,153.0],"sample":180.0},{"range":[160.2,241.0],"normal":[207.2,221.2],"sample":null}],"jointSlot":0,"pairWedges":[[-7.2,110.0],[-107.8,-62.2],[133.0,221.2]]}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs mcda-joint-pie-arcs --example public.png
node evaluation/evaluate.mjs mcda-joint-pie-arcs --reference target.png --index 0
~~~

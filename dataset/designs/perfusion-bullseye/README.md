# perfusion-bullseye

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/perfusion-bullseye/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `perfusion-bullseye` · **Catalog anchor** `c9dab5ae169c-p015-e1a6a77cc9:1`

A Survey of Medical Visualization Through the Lens of Metaphors, p. 15, Fig. 13, panel bottom

**Drawing source**  [PerfusionBullseyeGlyph.vue](PerfusionBullseyeGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"segments":[{"id":1,"rest":"#fbfffe","stress":"#fbfffe"},{"id":2,"rest":"#84ffa5","stress":"#84ffc6"},{"id":3,"rest":"#87ff84","stress":"#84ff9e"},{"id":4,"rest":"#ffffff","stress":"#3c0201"},{"id":5,"rest":"#85ffff","stress":"#86fee3"},{"id":6,"rest":"#85ffff","stress":"#f6ffff"},{"id":7,"rest":"#fbfffe","stress":"#93ffff"},{"id":8,"rest":"#85bf47","stress":"#84ffaa"},{"id":9,"rest":"#86eb71","stress":"#84ff8b"},{"id":10,"rest":"#0e0000","stress":"#ffffff"},{"id":11,"rest":"#85fd82","stress":"#84ff8b"},{"id":12,"rest":"#e5fffc","stress":"#795301"},{"id":13,"rest":"#d9ffff","stress":"#86ffd1"},{"id":14,"rest":"#7c951f","stress":"#85fedb"},{"id":15,"rest":"#290008","stress":"#0e0000"},{"id":16,"rest":"#e1ffff","stress":"#84fea7"}]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs perfusion-bullseye --example public.png
node evaluation/evaluate.mjs perfusion-bullseye --reference target.png --index 0
~~~

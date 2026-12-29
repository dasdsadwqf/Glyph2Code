# mcda-grouped-bars

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/mcda-grouped-bars/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `mcda-grouped-bars` · **Catalog anchor** `f808b556a873-p008-d57d28e73d:5`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 8, Fig. 7, panel e

**Drawing source**  [McdaGlyph.vue](../_shared/mcda/McdaGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "values": [
    0.44969,
    0.82426,
    0.32484,
    0.19998,
    0.6994,
    0.84965,
    0.39996,
    0.94911,
    0.74913,
    0.27511
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs mcda-grouped-bars --example public.png
node evaluation/evaluate.mjs mcda-grouped-bars --reference target.png --index 0
~~~

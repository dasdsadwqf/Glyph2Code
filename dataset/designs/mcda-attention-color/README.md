# mcda-attention-color

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/mcda-attention-color/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `mcda-attention-color` · **Catalog anchor** `f808b556a873-p008-08fd058771:1`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 8, Fig. 6, panel a

**Drawing source**  [McdaGlyph.vue](../_shared/mcda/McdaGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "values": [
    0.62425,
    0.37032,
    0.87289,
    0.49728
  ],
  "colors": [
    "#ff0000",
    "#ff0000",
    "#0000ff",
    "#92d050"
  ],
  "directions": [
    90,
    -90,
    0,
    0
  ],
  "solidRing": true
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs mcda-attention-color --example public.png
node evaluation/evaluate.mjs mcda-attention-color --reference target.png --index 0
~~~

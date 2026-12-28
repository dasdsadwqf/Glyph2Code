# mcda-attention-color

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `mcda-attention-color` · **Catalog anchor** `f808b556a873-p008-08fd058771:1`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 8, Fig. 6, panel a

**Drawing source**  [McdaGlyph.vue](../_shared/mcda/McdaGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs mcda-attention-color --example public.png
node evaluation/evaluate.mjs mcda-attention-color --reference target.png --index 0
~~~

# mcda-attention-arc

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `mcda-attention-arc` · **Catalog anchor** `f808b556a873-p008-08fd058771:3`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 8, Fig. 6, panel b

**Drawing source**  [McdaGlyph.vue](../_shared/mcda/McdaGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.4065,
    0.60128
  ],
  "arc": 293.486,
  "dotArc": 123.365,
  "marker": 0.10637,
  "field": "#c3d69b"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs mcda-attention-arc --example public.png
node evaluation/evaluate.mjs mcda-attention-arc --reference target.png --index 0
~~~

# popi-radial

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `popi-radial` · **Catalog anchor** `86bb935fcc81-p004-8d249c1382:2`

PoPI: Glyph Designs for Collaborative Filtering on Interactive Tabletops, p. 4, Fig. 3

**Drawing source**  [PopiGlyph.vue](../_shared/popi/PopiGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "matched": [
    false,
    false,
    true,
    true,
    true
  ],
  "bearings": [
    -125.76322,
    -153.41285,
    155.35634,
    55.73841,
    -28.54615
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs popi-radial --example public.png
node evaluation/evaluate.mjs popi-radial --reference target.png --index 0
~~~

# popi-grid

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `popi-grid` · **Catalog anchor** `86bb935fcc81-p002-963bcb41f2:1`

PoPI: Glyph Designs for Collaborative Filtering on Interactive Tabletops, p. 2, Fig. 1

**Drawing source**  [PopiGlyph.vue](../_shared/popi/PopiGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "filters": [
    {
      "matched": true,
      "color": "#00b9d8"
    },
    {
      "matched": false,
      "color": "#6bd149"
    },
    {
      "matched": false,
      "color": "#c800ba"
    },
    {
      "matched": false,
      "color": "#ddd592"
    },
    {
      "matched": true,
      "color": "#cc1d1b"
    }
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs popi-grid --example public.png
node evaluation/evaluate.mjs popi-grid --reference target.png --index 0
~~~

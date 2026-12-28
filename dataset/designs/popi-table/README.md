# popi-table

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `popi-table` · **Catalog anchor** `86bb935fcc81-p002-1e892c7123:4`

PoPI: Glyph Designs for Collaborative Filtering on Interactive Tabletops, p. 2, Fig. 2, panel C1

**Drawing source**  [PopiGlyph.vue](../_shared/popi/PopiGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "collaborators": [
    {
      "color": "#aaaacc",
      "matched": false,
      "bearing": -28.24334,
      "distance": 16.10482
    },
    {
      "color": "#aaaacc",
      "matched": false,
      "bearing": -117.4108,
      "distance": 10.05405
    },
    {
      "color": "#b2f344",
      "matched": true,
      "bearing": -148.76,
      "distance": 14.33539
    },
    {
      "color": "#5ee5ff",
      "matched": true,
      "bearing": 149.66151,
      "distance": 14.79076
    },
    {
      "color": "#f18ce9",
      "matched": true,
      "bearing": 57.49108,
      "distance": 12.83601
    }
  ],
  "hideUnmatched": false
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs popi-table --example public.png
node evaluation/evaluate.mjs popi-table --reference target.png --index 0
~~~

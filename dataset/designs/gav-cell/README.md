# gav-cell

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `gav-cell` · **Catalog anchor** `1285b923d0fa-p004-f24a182e20:2`

Geovisual analytics for self-organizing network data, p. 4, Fig. 5, panel b

**Drawing source**  [GavCellGlyph.vue](GavCellGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "outline": [
    1,
    1
  ],
  "selectedServing": true,
  "selectedTarget": true,
  "flags": {
    "relationChanged": true,
    "pciChanged": true,
    "extremeCell": true,
    "servingExtreme": true,
    "targetExtreme": true
  },
  "cgi": 452,
  "pci": 370,
  "previousPCI": 2
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs gav-cell --example public.png
node evaluation/evaluate.mjs gav-cell --reference target.png --index 0
~~~

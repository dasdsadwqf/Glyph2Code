# gav-cell

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/gav-cell/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `gav-cell` · **Catalog anchor** `1285b923d0fa-p004-f24a182e20:2`

Geovisual analytics for self-organizing network data, p. 4, Fig. 5, panel b

**Drawing source**  [GavCellGlyph.vue](GavCellGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs gav-cell --example public.png
node evaluation/evaluate.mjs gav-cell --reference target.png --index 0
~~~

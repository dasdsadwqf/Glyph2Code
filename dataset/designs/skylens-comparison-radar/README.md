# skylens-comparison-radar

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/skylens-comparison-radar/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `skylens-comparison-radar` · **Catalog anchor** `8b6019ba00e0-p006-3191b26b40:2`

SkyLens: Visual Analysis of Skyline on Multi-Dimensional Data, p. 6, Fig. 6, panel 6 overview

**Drawing source**  [SkyLensComparisonRadarGlyph.vue](SkyLensComparisonRadarGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "record": {
    "id": "C",
    "attrsByAxis": {
      "I": 4.4278,
      "II": 6.8032,
      "III": 8.9982,
      "IV": 3.9321,
      "V": 8.6946,
      "VI": 3.646
    },
    "ranksByAxis": {
      "I": 8,
      "II": 9.5,
      "III": 9,
      "IV": 6.603,
      "V": 10,
      "VI": 6.603
    },
    "score": 18
  },
  "context": {}
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs skylens-comparison-radar --example public.png
node evaluation/evaluate.mjs skylens-comparison-radar --reference target.png --index 0
~~~

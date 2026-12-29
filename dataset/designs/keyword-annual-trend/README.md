# keyword-annual-trend

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/keyword-annual-trend/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `keyword-annual-trend` · **Catalog anchor** `fbd986c71641-p007-b407efe7a1:1`

Visualization as Seen through its Research Paper Keywords, p. 7, Fig. Table 6

**Drawing source**  [KeywordTrendGlyph.vue](../_shared/keyword-trend/KeywordTrendGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "values": [
    4,
    5,
    7,
    10,
    6,
    5,
    4,
    8,
    12,
    14,
    10,
    13,
    17,
    18,
    19,
    23
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs keyword-annual-trend --example public.png
node evaluation/evaluate.mjs keyword-annual-trend --reference target.png --index 0
~~~

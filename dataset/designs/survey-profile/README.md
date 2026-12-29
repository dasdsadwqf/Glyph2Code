# survey-profile

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/survey-profile/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `survey-profile` · **Catalog anchor** `de5ff804f661-p009-cc37d1cf96:1`

A Systematic Review of Experimental Studies on Data Glyphs, p. 9, Fig. Table 8

**Drawing source**  [SurveyProfileGlyph.vue](SurveyProfileGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "values": [
    0.6423305841680643,
    0.9657319393421431,
    0.5324957503929129,
    0.7372940531246484,
    0.05271883506598116,
    0.3210723128476294
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs survey-profile --example public.png
node evaluation/evaluate.mjs survey-profile --reference target.png --index 0
~~~

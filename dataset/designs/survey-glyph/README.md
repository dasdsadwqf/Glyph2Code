# survey-glyph

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/survey-glyph/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `survey-glyph` · **Catalog anchor** `8aaee2180f56-p004-f715f9865d:1`

Glyphs for Exploring Crowd-sourced Subjective Survey Classification, p. 4, Fig. 5, panel 照片 385

**Drawing source**  [SurveyGlyph.vue](SurveyGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "responses": [
    {
      "answers": [
        1,
        1,
        0,
        0,
        0,
        1,
        1
      ],
      "count": 8
    }
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs survey-glyph --example public.png
node evaluation/evaluate.mjs survey-glyph --reference target.png --index 0
~~~

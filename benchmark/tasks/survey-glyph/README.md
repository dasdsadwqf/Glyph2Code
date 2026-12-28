# survey-glyph

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `survey-glyph` · **Anchor** `8aaee2180f56-p004-f715f9865d:1`

Glyphs for Exploring Crowd-sourced Subjective Survey Classification, p. 4, Fig. 5, panel 照片 385

**Drawing source**  [SurveyGlyph.vue](../../../dataset/glyphs/survey/SurveyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py survey-glyph --example public.png
python evaluation/evaluate.py survey-glyph --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/survey-glyph.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

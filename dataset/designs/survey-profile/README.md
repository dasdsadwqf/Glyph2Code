# survey-profile

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `survey-profile` · **Catalog anchor** `de5ff804f661-p009-cc37d1cf96:1`

A Systematic Review of Experimental Studies on Data Glyphs, p. 9, Fig. Table 8

**Drawing source**  [SurveyProfileGlyph.vue](../../glyphs/survey-profile/SurveyProfileGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py survey-profile --example public.png
python evaluation/evaluate.py survey-profile --reference target.png --index 0
~~~

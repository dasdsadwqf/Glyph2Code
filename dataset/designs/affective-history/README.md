# affective-history

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `affective-history` · **Catalog anchor** `775ea7330c3f-p003-dabac2031c:1`

Glyph-Based Visualization of Affective States, p. 3, Fig. 5

**Drawing source**  [AffectiveHistoryGlyph.vue](../../glyphs/affective-history/AffectiveHistoryGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "valence": [
    4,
    1,
    1,
    5,
    9,
    7
  ],
  "arousal": [
    7,
    1,
    1,
    1,
    7,
    7
  ],
  "dominance": [
    3,
    5,
    5,
    5,
    5,
    5
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py affective-history --example public.png
python evaluation/evaluate.py affective-history --reference target.png --index 0
~~~

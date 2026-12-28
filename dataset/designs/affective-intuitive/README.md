# affective-intuitive

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `affective-intuitive` · **Catalog anchor** `775ea7330c3f-p003-31bfc23567:1`

Glyph-Based Visualization of Affective States, p. 3, Fig. 3

**Drawing source**  [AffectiveIntuitiveGlyph.vue](../../glyphs/affective-intuitive/AffectiveIntuitiveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "valence": 5,
  "arousal": 9
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py affective-intuitive --example public.png
python evaluation/evaluate.py affective-intuitive --reference target.png --index 0
~~~

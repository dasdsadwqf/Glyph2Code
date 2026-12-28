# serendip-aggregate

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `serendip-aggregate` · **Catalog anchor** `771d10b83a08-p005-4e64cfc29a:2`

Serendip: Topic Model-Driven Visual Exploration of Text Corpora, p. 5, Fig. 3

**Drawing source**  [visible-radius-reference.js](../../glyphs/serendip-aggregate/visible-radius-reference.js) · [SerendipGlyph.vue](../../glyphs/serendip-aggregate/SerendipGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "meanRadius": 31.885099885352275,
  "contourRadii": [
    6.657822041237247,
    15.324311535051445,
    46.89047846528838
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py serendip-aggregate --example public.png
python evaluation/evaluate.py serendip-aggregate --reference target.png --index 0
~~~

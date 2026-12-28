# serendip-aggregate

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `serendip-aggregate` · **Anchor** `771d10b83a08-p005-4e64cfc29a:2`

Serendip: Topic Model-Driven Visual Exploration of Text Corpora, p. 5, Fig. 3

**Drawing source**  [visible-radius-reference.js](../../../dataset/glyphs/serendip-aggregate/visible-radius-reference.js) · [SerendipGlyph.vue](../../../dataset/glyphs/serendip-aggregate/SerendipGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py serendip-aggregate --example public.png
python evaluation/evaluate.py serendip-aggregate --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/serendip-aggregate.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

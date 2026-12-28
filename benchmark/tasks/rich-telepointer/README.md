# rich-telepointer

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `rich-telepointer` · **Anchor** `672a495ae434-p004-1c26600c94:2`

Improving recognition and characterization in groupware with rich embodiments, p. 4, Fig. 3

**Drawing source**  [RichTelepointerGlyph.vue](../../../dataset/glyphs/rich-telepointer/RichTelepointerGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "activity": "low",
  "name": "Default User",
  "age": 25,
  "tipRgb": [
    0,
    0,
    0
  ],
  "bodyRgb": [
    249,
    249,
    249
  ],
  "markerRgb": [
    58,
    62,
    229
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py rich-telepointer --example public.png
python evaluation/evaluate.py rich-telepointer --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/rich-telepointer.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

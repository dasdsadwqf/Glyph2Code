# rich-telepointer

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `rich-telepointer` · **Catalog anchor** `672a495ae434-p004-1c26600c94:2`

Improving recognition and characterization in groupware with rich embodiments, p. 4, Fig. 3

**Drawing source**  [RichTelepointerGlyph.vue](../../glyphs/rich-telepointer/RichTelepointerGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py rich-telepointer --example public.png
python evaluation/evaluate.py rich-telepointer --reference target.png --index 0
~~~

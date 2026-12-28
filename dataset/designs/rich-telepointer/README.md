# rich-telepointer

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/rich-telepointer/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `rich-telepointer` · **Catalog anchor** `672a495ae434-p004-1c26600c94:2`

Improving recognition and characterization in groupware with rich embodiments, p. 4, Fig. 3

**Drawing source**  [RichTelepointerGlyph.vue](RichTelepointerGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs rich-telepointer --example public.png
node evaluation/evaluate.mjs rich-telepointer --reference target.png --index 0
~~~

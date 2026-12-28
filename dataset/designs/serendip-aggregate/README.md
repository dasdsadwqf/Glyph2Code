# serendip-aggregate

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/serendip-aggregate/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `serendip-aggregate` · **Catalog anchor** `771d10b83a08-p005-4e64cfc29a:2`

Serendip: Topic Model-Driven Visual Exploration of Text Corpora, p. 5, Fig. 3

**Drawing source**  [visible-radius-reference.js](visible-radius-reference.js) · [SerendipGlyph.vue](SerendipGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs serendip-aggregate --example public.png
node evaluation/evaluate.mjs serendip-aggregate --reference target.png --index 0
~~~

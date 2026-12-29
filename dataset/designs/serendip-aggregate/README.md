# serendip-aggregate

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/serendip-aggregate/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `serendip-aggregate` · **Catalog anchor** `771d10b83a08-p005-4e64cfc29a:2`

Serendip: Topic Model-Driven Visual Exploration of Text Corpora, p. 5, Fig. 3

**Drawing source**  [visible-radius-reference.js](visible-radius-reference.js) · [SerendipGlyph.vue](SerendipGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs serendip-aggregate --example public.png
node evaluation/evaluate.mjs serendip-aggregate --reference target.png --index 0
~~~

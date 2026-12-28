# word-sized-aoi

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/word-sized-aoi/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `word-sized-aoi` · **Catalog anchor** `87b8bbbd192c-p002-18f6bbf599:6`

Word-Sized Graphics for Scientific Texts, p. 2, Fig. 1, panel c

**Drawing source**  [WordSizedAoiGlyph.vue](WordSizedAoiGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "transitions": [
    {
      "from": "destination",
      "to": "transfer-2",
      "count": 1
    },
    {
      "from": "destination",
      "to": "main-station",
      "count": 1
    },
    {
      "from": "transfer-2",
      "to": "main-station",
      "count": 1
    },
    {
      "from": "main-station",
      "to": "destination",
      "count": 3
    }
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs word-sized-aoi --example public.png
node evaluation/evaluate.mjs word-sized-aoi --reference target.png --index 0
~~~

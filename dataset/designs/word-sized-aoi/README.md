# word-sized-aoi

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `word-sized-aoi` · **Catalog anchor** `87b8bbbd192c-p002-18f6bbf599:6`

Word-Sized Graphics for Scientific Texts, p. 2, Fig. 1, panel c

**Drawing source**  [WordSizedAoiGlyph.vue](../../glyphs/word-sized-aoi/WordSizedAoiGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py word-sized-aoi --example public.png
python evaluation/evaluate.py word-sized-aoi --reference target.png --index 0
~~~

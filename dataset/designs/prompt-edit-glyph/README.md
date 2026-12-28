# prompt-edit-glyph

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/prompt-edit-glyph/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `prompt-edit-glyph` · **Catalog anchor** `12e21d4aee15-p005-dc068eafb5:1`

PrompTHis: Visualizing the Process and Influence of Prompt Editing During Text-to-Image Creation, p. 5, Fig. 3

**Drawing source**  [RegisteredPromptEditGlyph.vue](RegisteredPromptEditGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "firstShare": 0.5,
  "cutoffPx": null,
  "slices": [
    {
      "radiusPx": 10.886758389090833,
      "action": "insert",
      "included": true
    },
    {
      "radiusPx": 10.886758389090833,
      "action": "insert",
      "included": true
    }
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs prompt-edit-glyph --example public.png
node evaluation/evaluate.mjs prompt-edit-glyph --reference target.png --index 0
~~~

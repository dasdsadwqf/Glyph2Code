# prompt-edit-glyph

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `prompt-edit-glyph` · **Catalog anchor** `12e21d4aee15-p005-dc068eafb5:1`

PrompTHis: Visualizing the Process and Influence of Prompt Editing During Text-to-Image Creation, p. 5, Fig. 3

**Drawing source**  [RegisteredPromptEditGlyph.vue](../../glyphs/prompt-edit-glyph/RegisteredPromptEditGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py prompt-edit-glyph --example public.png
python evaluation/evaluate.py prompt-edit-glyph --reference target.png --index 0
~~~

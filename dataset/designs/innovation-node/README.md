# innovation-node

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `innovation-node` · **Catalog anchor** `d371142cef15-p006-836752f2a0:1`

InnovationInsights: A Visual Analytics Approach for Understanding the Dual Frontiers of Science and Technology, p. 6, Fig. 4

**Drawing source**  [InnovationNodeGlyph.vue](../../glyphs/innovation-node/InnovationNodeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "id": "paper group",
  "paperCount": 13,
  "meanPatentCitations": 0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py innovation-node --example public.png
python evaluation/evaluate.py innovation-node --reference target.png --index 0
~~~

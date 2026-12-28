# innovation-node

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `innovation-node` · **Anchor** `d371142cef15-p006-836752f2a0:1`

InnovationInsights: A Visual Analytics Approach for Understanding the Dual Frontiers of Science and Technology, p. 6, Fig. 4

**Drawing source**  [InnovationNodeGlyph.vue](../../../dataset/glyphs/innovation-node/InnovationNodeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "id": "paper group",
  "paperCount": 13,
  "meanPatentCitations": 0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py innovation-node --example public.png
python evaluation/evaluate.py innovation-node --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/innovation-node.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

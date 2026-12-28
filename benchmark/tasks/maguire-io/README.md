# maguire-io

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `maguire-io` · **Anchor** `dadac1dea1ab-p008-67df9d9048:1`

Taxonomy-Based Glyph Design---with a Case Study on Visualizing Workflows of Biological Experiments, p. 8, Fig. 10

**Drawing source**  [MaguireWorkflowGlyph.vue](../../../dataset/glyphs/maguire-workflow/MaguireWorkflowGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "category": "material",
  "level": 7
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py maguire-io --example public.png
python evaluation/evaluate.py maguire-io --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/maguire-io.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

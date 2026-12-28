# edge-attributes

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `edge-attributes` · **Anchor** `6f257d797892-p003-b4d502a63e:1`

Representing Uncertainty in Graph Edges: An Evaluation of Paired Visual Variables, p. 3, Fig. 1

**Drawing source**  [EdgeAttributesGlyph.vue](../../../dataset/glyphs/edge-attributes/EdgeAttributesGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "certainty": 0,
  "certaintyChannel": "none",
  "strengthChannel": "width",
  "strength": 0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py edge-attributes --example public.png
python evaluation/evaluate.py edge-attributes --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/edge-attributes.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

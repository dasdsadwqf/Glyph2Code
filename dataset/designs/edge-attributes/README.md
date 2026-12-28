# edge-attributes

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `edge-attributes` · **Catalog anchor** `6f257d797892-p003-b4d502a63e:1`

Representing Uncertainty in Graph Edges: An Evaluation of Paired Visual Variables, p. 3, Fig. 1

**Drawing source**  [EdgeAttributesGlyph.vue](../../glyphs/edge-attributes/EdgeAttributesGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "certainty": 0,
  "certaintyChannel": "none",
  "strengthChannel": "width",
  "strength": 0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py edge-attributes --example public.png
python evaluation/evaluate.py edge-attributes --reference target.png --index 0
~~~

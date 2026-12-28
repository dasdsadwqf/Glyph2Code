# weighted-adjacency

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `weighted-adjacency` · **Catalog anchor** `b614fbb58fba-p005-f5e99357ba:1`

Weighted graph comparison techniques for brain connectivity analysis, p. 5, Fig. 4

**Drawing source**  [WeightedAdjacencyGlyph.vue](../../glyphs/weighted-adjacency/WeightedAdjacencyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "graph1Gray": 226,
  "graph2Gray": 168
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py weighted-adjacency --example public.png
python evaluation/evaluate.py weighted-adjacency --reference target.png --index 0
~~~

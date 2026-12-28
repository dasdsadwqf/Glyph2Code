# network-pile

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `network-pile` · **Anchor** `e9cb7b36e28d-p006-1c37cfada9:1`

Towards Efficient Visual Simplification of Computational Graphs in Deep Neural Networks, p. 6, Fig. 8, panel a

**Drawing source**  [NetworkPileGlyph.vue](../../../dataset/glyphs/network-pile/NetworkPileGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "category": "blue",
  "count": 1,
  "spacing": 4.773787479118942,
  "labelOffset": [
    7.550413885035439,
    -1.331752352692436
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py network-pile --example public.png
python evaluation/evaluate.py network-pile --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/network-pile.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

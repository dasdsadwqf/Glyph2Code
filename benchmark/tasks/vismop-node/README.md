# vismop-node

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `vismop-node` · **Anchor** `86da901dba23-p008-ff36643a4c:1`

visMOP - A Visual Analytics Approach for Multi-omics Pathways, p. 8, Fig. 8

**Drawing source**  [VisMopNodeGlyph.vue](../../../dataset/glyphs/vis-mop-node/VisMopNodeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "node": {
    "kind": "metabolite",
    "values": [
      null
    ]
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py vismop-node --example public.png
python evaluation/evaluate.py vismop-node --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/vismop-node.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

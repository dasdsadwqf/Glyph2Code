# biofabric-motif-diagram

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `biofabric-motif-diagram` · **Anchor** `6c6cebf05c99-p001-21a8659677:1`

Motif Simplification for BioFabric Network Visualizations: Improving Pattern Recognition and Interpretation, p. 1, Fig. 1, panel node-link simplification

**Drawing source**  [BioFabricNodeLinkMotifSymbol.vue](../../../dataset/glyphs/bio-fabric-node-link-motif-symbol/BioFabricNodeLinkMotifSymbol.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "kind": "semi-clique"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py biofabric-motif-diagram --example public.png
python evaluation/evaluate.py biofabric-motif-diagram --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/biofabric-motif-diagram.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

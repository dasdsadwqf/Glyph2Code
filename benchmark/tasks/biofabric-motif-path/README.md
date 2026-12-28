# biofabric-motif-path

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `biofabric-motif-path` · **Anchor** `6c6cebf05c99-p001-21a8659677:7`

Motif Simplification for BioFabric Network Visualizations: Improving Pattern Recognition and Interpretation, p. 1, Fig. 1, panel BioFabric simplification

**Drawing source**  [BioFabricMotifGlyph.vue](../../../dataset/glyphs/bio-fabric-motif/BioFabricMotifGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "nodes": 4
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py biofabric-motif-path --example public.png
python evaluation/evaluate.py biofabric-motif-path --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/biofabric-motif-path.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

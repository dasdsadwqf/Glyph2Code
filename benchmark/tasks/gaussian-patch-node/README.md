# gaussian-patch-node

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `gaussian-patch-node` · **Anchor** `2c941e029e7b-p007-3d7c3c5201:1`

Critical Points of Gaussian-Distributed Scalar Fields on Simplicial Grids, p. 7, Fig. 5, panel b

**Drawing source**  [GaussianPatchNodeGlyph.vue](../../../dataset/glyphs/gaussian-patch-node/GaussianPatchNodeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "brightSectorShare": 0.39261026152646394
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py gaussian-patch-node --example public.png
python evaluation/evaluate.py gaussian-patch-node --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/gaussian-patch-node.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

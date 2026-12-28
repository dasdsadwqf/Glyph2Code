# gaussian-patch-node

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `gaussian-patch-node` · **Catalog anchor** `2c941e029e7b-p007-3d7c3c5201:1`

Critical Points of Gaussian-Distributed Scalar Fields on Simplicial Grids, p. 7, Fig. 5, panel b

**Drawing source**  [GaussianPatchNodeGlyph.vue](../../glyphs/gaussian-patch-node/GaussianPatchNodeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "brightSectorShare": 0.39261026152646394
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py gaussian-patch-node --example public.png
python evaluation/evaluate.py gaussian-patch-node --reference target.png --index 0
~~~

# wall-shear-stress

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `wall-shear-stress` · **Anchor** `7b26a96f2ad8-p005-dc61cdb951:1`

Comparative Blood Flow Visualization for Cerebral Aneurysm Treatment Assessment, p. 5, Fig. 3, panel Zoom 1

**Drawing source**  [WallShearStressGlyph.vue](../../../dataset/glyphs/wall-shear-stress/WallShearStressGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "peak": 1.0,
  "configuration": 3
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py wall-shear-stress --example public.png
python evaluation/evaluate.py wall-shear-stress --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/wall-shear-stress.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

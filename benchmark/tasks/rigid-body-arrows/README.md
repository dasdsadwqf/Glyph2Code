# rigid-body-arrows

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `rigid-body-arrows` · **Anchor** `b142ecb8e0c5-p004-e95a9953f2:1`

Interactive 3D visualization of rigid body systems, p. 4, Fig. 6, panel a

**Drawing source**  [RigidBodyArrowGlyph.vue](../../../dataset/glyphs/rigid-body-arrow/RigidBodyArrowGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "tail": [
    190.10400390625,
    339.0479736328125
  ],
  "tip": [
    190.10400390625,
    25.9840087890625
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py rigid-body-arrows --example public.png
python evaluation/evaluate.py rigid-body-arrows --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/rigid-body-arrows.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

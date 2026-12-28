# particle-target

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `particle-target` · **Anchor** `022ea6dd8eb3-p007-dfe90aceb8:1`

Pointillist and Glyph-based Visualization of Nanoparticles in Formation, p. 7, Fig. 10

**Drawing source**  [ParticleTargetGlyph.vue](../../../dataset/glyphs/particle-target/ParticleTargetGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "counts": [
    0.84,
    0.91,
    0.89,
    0.35000000000000003,
    0.1,
    0.62
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py particle-target --example public.png
python evaluation/evaluate.py particle-target --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/particle-target.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

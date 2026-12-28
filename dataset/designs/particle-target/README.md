# particle-target

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `particle-target` · **Catalog anchor** `022ea6dd8eb3-p007-dfe90aceb8:1`

Pointillist and Glyph-based Visualization of Nanoparticles in Formation, p. 7, Fig. 10

**Drawing source**  [ParticleTargetGlyph.vue](../../glyphs/particle-target/ParticleTargetGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py particle-target --example public.png
python evaluation/evaluate.py particle-target --reference target.png --index 0
~~~

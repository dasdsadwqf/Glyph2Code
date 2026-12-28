# particle-spot

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `particle-spot` · **Anchor** `022ea6dd8eb3-p004-e77f872632:1`

Pointillist and Glyph-based Visualization of Nanoparticles in Formation, p. 4, Fig. 3

**Drawing source**  [ParticleSpotGlyph.vue](../../../dataset/glyphs/particle-spot/ParticleSpotGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sigma": 7.0,
  "color": "#ffd539"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py particle-spot --example public.png
python evaluation/evaluate.py particle-spot --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/particle-spot.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

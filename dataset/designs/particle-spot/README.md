# particle-spot

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `particle-spot` · **Catalog anchor** `022ea6dd8eb3-p004-e77f872632:1`

Pointillist and Glyph-based Visualization of Nanoparticles in Formation, p. 4, Fig. 3

**Drawing source**  [ParticleSpotGlyph.vue](ParticleSpotGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sigma": 7.0,
  "color": "#ffd539"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs particle-spot --example public.png
node evaluation/evaluate.mjs particle-spot --reference target.png --index 0
~~~

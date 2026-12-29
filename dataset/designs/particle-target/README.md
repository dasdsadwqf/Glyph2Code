# particle-target

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/particle-target/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `particle-target` · **Catalog anchor** `022ea6dd8eb3-p007-dfe90aceb8:1`

Pointillist and Glyph-based Visualization of Nanoparticles in Formation, p. 7, Fig. 10

**Drawing source**  [ParticleTargetGlyph.vue](ParticleTargetGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs particle-target --example public.png
node evaluation/evaluate.mjs particle-target --reference target.png --index 0
~~~

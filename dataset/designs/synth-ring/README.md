# synth-ring

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/synth-ring/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `synth-ring` · **Catalog anchor** `2a765d8d8e21-p008-b4fcfee3e1:1`

SynthLens: Visual Analytics for Facilitating Multi-Step Synthetic Route Design, p. 8, Fig. 6

**Drawing source**  [SynthRingGlyph.vue](SynthRingGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "totalDuration": 0.8148854523969096,
  "duration": 0.498745609551241,
  "yield": 0.5927172437334126,
  "totalYield": 0.3059251634169163,
  "difficultyTone": [
    0.5,
    0.5,
    0.5
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs synth-ring --example public.png
node evaluation/evaluate.mjs synth-ring --reference target.png --index 0
~~~

# synth-ring

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/synth-ring/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `synth-ring` · **Catalog anchor** `2a765d8d8e21-p008-b4fcfee3e1:1`

SynthLens: Visual Analytics for Facilitating Multi-Step Synthetic Route Design, p. 8, Fig. 6

**Drawing source**  [SynthRingGlyph.vue](SynthRingGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs synth-ring --example public.png
node evaluation/evaluate.mjs synth-ring --reference target.png --index 0
~~~

# synth-ring

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `synth-ring` · **Anchor** `2a765d8d8e21-p008-b4fcfee3e1:1`

SynthLens: Visual Analytics for Facilitating Multi-Step Synthetic Route Design, p. 8, Fig. 6

**Drawing source**  [SynthRingGlyph.vue](../../../dataset/glyphs/synth-ring/SynthRingGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py synth-ring --example public.png
python evaluation/evaluate.py synth-ring --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/synth-ring.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

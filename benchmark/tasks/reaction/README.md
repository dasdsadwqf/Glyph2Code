# reaction

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `reaction` · **Anchor** `2a765d8d8e21-p008-255a436c06:1`

SynthLens: Visual Analytics for Facilitating Multi-Step Synthetic Route Design, p. 6, Fig. 4, panel D3, Reaction 62

**Drawing source**  [SynthReactionGlyph.vue](../../../dataset/glyphs/synth-reaction/SynthReactionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "duration": 0.425,
  "totalDuration": 0.64375,
  "yield": 0.9955290844535033,
  "totalYield": 0.544723461304747,
  "difficulty": [
    0.0,
    0.0,
    0.0
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py reaction --example public.png
python evaluation/evaluate.py reaction --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/reaction.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

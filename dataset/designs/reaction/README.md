# reaction

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `reaction` · **Reference source** `8543e6aef0b2-p006-f04-public-reaction62` · **Catalog anchor** `2a765d8d8e21-p008-255a436c06:1`

SynthLens: Visual Analytics for Facilitating Multi-Step Synthetic Route Design, p. 6, Fig. 4, panel D3, Reaction 62

**Drawing source**  [SynthReactionGlyph.vue](../../glyphs/synth-reaction/SynthReactionGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py reaction --example public.png
python evaluation/evaluate.py reaction --reference target.png --index 0
~~~

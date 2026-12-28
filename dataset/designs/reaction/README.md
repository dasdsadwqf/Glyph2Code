# reaction

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/reaction/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `reaction` · **Reference source** `8543e6aef0b2-p006-f04-public-reaction62` · **Catalog anchor** `2a765d8d8e21-p008-255a436c06:1`

SynthLens: Visual Analytics for Facilitating Multi-Step Synthetic Route Design, p. 6, Fig. 4, panel D3, Reaction 62

**Drawing source**  [SynthReactionGlyph.vue](SynthReactionGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs reaction --example public.png
node evaluation/evaluate.mjs reaction --reference target.png --index 0
~~~

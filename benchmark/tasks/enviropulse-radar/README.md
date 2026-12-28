# enviropulse-radar

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `enviropulse-radar` · **Anchor** `7c058a6de7fa-p006-1533648af0:13`

EnviroPulse: Providing Feedback about the Expected Affective Valence of the Environment, p. 6, Fig. 5

**Drawing source**  [EnviroPulseGlyph.vue](../../../dataset/glyphs/enviro-pulse/EnviroPulseGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "valence": 0.51,
  "factors": [
    0.8975210690846448,
    0.8334286719535748,
    0.9824575790846817,
    0.8702725703223959,
    0.8784844547006606,
    0.8693085542855792
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py enviropulse-radar --example public.png
python evaluation/evaluate.py enviropulse-radar --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/enviropulse-radar.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

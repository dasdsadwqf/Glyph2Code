# enviropulse-wave

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `enviropulse-wave` · **Anchor** `7c058a6de7fa-p006-1533648af0:4`

EnviroPulse: Providing Feedback about the Expected Affective Valence of the Environment, p. 6, Fig. 5

**Drawing source**  [EnviroPulseGlyph.vue](../../../dataset/glyphs/enviro-pulse/EnviroPulseGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "valenceClass": "positive"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py enviropulse-wave --example public.png
python evaluation/evaluate.py enviropulse-wave --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/enviropulse-wave.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

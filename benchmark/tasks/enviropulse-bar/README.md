# enviropulse-bar

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `enviropulse-bar` · **Anchor** `7c058a6de7fa-p006-1533648af0:1`

EnviroPulse: Providing Feedback about the Expected Affective Valence of the Environment, p. 6, Fig. 5

**Drawing source**  [EnviroPulseGlyph.vue](../../../dataset/glyphs/enviro-pulse/EnviroPulseGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "valence": 0.457089552238806
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py enviropulse-bar --example public.png
python evaluation/evaluate.py enviropulse-bar --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/enviropulse-bar.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

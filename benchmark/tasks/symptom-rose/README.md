# symptom-rose

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `symptom-rose` · **Anchor** `74ef261b1dcf-p005-006d345d20:1`

Roses Have Thorns: Understanding the Downside of Oncological Care Delivery Through Visual Analytics and Sequential Rule Mining, p. 5, Fig. 4

**Drawing source**  [SymptomRoseGlyph.vue](../../../dataset/glyphs/symptom-rose/SymptomRoseGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.20204001342210173,
    0.19243920842495396,
    0.26355601873233675,
    0.5859264683275258,
    0.883219513330019,
    0.8862340047858839,
    0.9561105059022612,
    0.9659748780255611,
    0.7000215676979386,
    0.33809796522888563,
    0.156271874603724,
    0.0714694930135126
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py symptom-rose --example public.png
python evaluation/evaluate.py symptom-rose --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/symptom-rose.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

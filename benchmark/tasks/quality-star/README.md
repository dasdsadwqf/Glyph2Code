# quality-star

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `quality-star` · **Anchor** `75fee6a26451-p006-7db1b5f5b8:1`

Exploratory Visualization of Multivariate Data with Variable Quality, p. 6, Fig. 10

**Drawing source**  [QualityStarGlyph.vue](../../../dataset/glyphs/quality-star/QualityStarGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "visibleLengths": [
    0.5492560847101766,
    0.5195460003930253,
    0.38859752818874865,
    0.9019033887416089
  ],
  "visibleQualities": [
    0.7916666666666666,
    0.625
  ],
  "recordQuality": 0.9504950495049505
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py quality-star --example public.png
python evaluation/evaluate.py quality-star --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/quality-star.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

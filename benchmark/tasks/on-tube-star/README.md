# on-tube-star

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `on-tube-star` · **Anchor** `16018ef1fa26-p003-cb7703b97a:6`

On-Tube Attribute Visualization for Multivariate Trajectory Data, p. 3, Fig. 2

**Drawing source**  [OnTubeGlyph.vue](../../../dataset/glyphs/on-tube/OnTubeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.942774,
    0.392916,
    0.842651,
    0.530132,
    0.76276
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py on-tube-star --example public.png
python evaluation/evaluate.py on-tube-star --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/on-tube-star.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

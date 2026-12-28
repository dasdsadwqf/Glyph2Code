# on-tube-sign

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `on-tube-sign` · **Anchor** `16018ef1fa26-p004-9568c86e11:1`

On-Tube Attribute Visualization for Multivariate Trajectory Data, p. 4, Fig. 3

**Drawing source**  [OnTubeGlyph.vue](../../../dataset/glyphs/on-tube/OnTubeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "value": -1.0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py on-tube-sign --example public.png
python evaluation/evaluate.py on-tube-sign --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/on-tube-sign.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

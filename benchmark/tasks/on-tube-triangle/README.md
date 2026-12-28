# on-tube-triangle

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `on-tube-triangle` · **Anchor** `16018ef1fa26-p003-cb7703b97a:1`

On-Tube Attribute Visualization for Multivariate Trajectory Data, p. 3, Fig. 2

**Drawing source**  [OnTubeGlyph.vue](../../../dataset/glyphs/on-tube/OnTubeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "width": 6.28900146484375,
  "height": 15.686996459960938,
  "color": "#dd4122"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py on-tube-triangle --example public.png
python evaluation/evaluate.py on-tube-triangle --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/on-tube-triangle.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

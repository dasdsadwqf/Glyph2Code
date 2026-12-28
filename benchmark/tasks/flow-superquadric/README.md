# flow-superquadric

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `flow-superquadric` · **Anchor** `8c6ec2f65847-p003-da4e00eed9:1`

Minimally immersive flow visualization, p. 3, Fig. 1

**Drawing source**  [FlowSuperquadricGlyph.vue](../../../dataset/glyphs/flow-superquadric/FlowSuperquadricGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "exponents": [
    0,
    0
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py flow-superquadric --example public.png
python evaluation/evaluate.py flow-superquadric --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/flow-superquadric.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

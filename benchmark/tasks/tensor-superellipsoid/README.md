# tensor-superellipsoid

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tensor-superellipsoid` · **Anchor** `6fa79f5d4fde-p002-e17656f384:145`

An Evaluation of Glyph Perception for Real Symmetric Traceless Tensor Properties, p. 2, Fig. 2, panel d，B-T 组，S 等级 ++，b 等级 −

**Drawing source**  [PositiveTensorGlyph.vue](../../../dataset/glyphs/tensor-superellipsoid/PositiveTensorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "orientation": "B-T",
  "uniaxiality": 1.0,
  "biaxiality": 0.16666666666666666
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tensor-superellipsoid --example public.png
python evaluation/evaluate.py tensor-superellipsoid --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tensor-superellipsoid.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

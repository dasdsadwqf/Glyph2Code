# tensor-box

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tensor-box` · **Anchor** `6fa79f5d4fde-p002-e17656f384:1`

An Evaluation of Glyph Perception for Real Symmetric Traceless Tensor Properties, p. 2, Fig. 2, panel a，B-T 组，S 等级 ++，b 等级 −

**Drawing source**  [TensorGlyph.vue](../../../dataset/glyphs/tensor/TensorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "uniaxiality": 1.0,
  "biaxiality": 0.16666666666666666,
  "orientation": "B-T"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tensor-box --example public.png
python evaluation/evaluate.py tensor-box --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tensor-box.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

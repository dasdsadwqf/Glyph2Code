# diffusion-footprint

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `diffusion-footprint` · **Anchor** `f3e1890d37a9-p006-41cd813faf:1`

Overview + Detail Visualization for Ensembles of Diffusion Tensors, p. 6, Fig. 6, panel a

**Drawing source**  [TensorFootprintGlyph.vue](../../../dataset/glyphs/tensor-footprint/TensorFootprintGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "axes": [
    82.5651,
    12.8638
  ],
  "corner": 0.7653,
  "rotation": -90.0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py diffusion-footprint --example public.png
python evaluation/evaluate.py diffusion-footprint --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/diffusion-footprint.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

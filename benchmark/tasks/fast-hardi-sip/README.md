# fast-hardi-sip

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `fast-hardi-sip` · **Anchor** `f1afce90abff-p001-b3ac2ce411:1`

Fast HARDI Uncertainty Quantification and Visualization with Spherical Sampling, p. 1, Fig. 1, panel 1(a)

**Drawing source**  [HardiSipGlyph.vue](../../../dataset/glyphs/hardi-sip/HardiSipGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "scales": [
    1.0,
    1.0,
    1.0,
    1.0,
    1.0
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py fast-hardi-sip --example public.png
python evaluation/evaluate.py fast-hardi-sip --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/fast-hardi-sip.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

# fast-hardi-sip

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `fast-hardi-sip` · **Catalog anchor** `f1afce90abff-p001-b3ac2ce411:1`

Fast HARDI Uncertainty Quantification and Visualization with Spherical Sampling, p. 1, Fig. 1, panel 1(a)

**Drawing source**  [HardiSipGlyph.vue](../../glyphs/hardi-sip/HardiSipGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py fast-hardi-sip --example public.png
python evaluation/evaluate.py fast-hardi-sip --reference target.png --index 0
~~~

# fast-hardi-sip

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/fast-hardi-sip/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `fast-hardi-sip` · **Catalog anchor** `f1afce90abff-p001-b3ac2ce411:1`

Fast HARDI Uncertainty Quantification and Visualization with Spherical Sampling, p. 1, Fig. 1, panel 1(a)

**Drawing source**  [HardiSipGlyph.vue](../_shared/hardi-sip/HardiSipGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs fast-hardi-sip --example public.png
node evaluation/evaluate.mjs fast-hardi-sip --reference target.png --index 0
~~~

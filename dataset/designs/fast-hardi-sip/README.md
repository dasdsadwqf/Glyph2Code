# fast-hardi-sip

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/fast-hardi-sip/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `fast-hardi-sip` · **Catalog anchor** `f1afce90abff-p001-b3ac2ce411:1`

Fast HARDI Uncertainty Quantification and Visualization with Spherical Sampling, p. 1, Fig. 1, panel 1(a)

**Drawing source**  [HardiSipGlyph.vue](../_shared/hardi-sip/HardiSipGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs fast-hardi-sip --example public.png
node evaluation/evaluate.mjs fast-hardi-sip --reference target.png --index 0
~~~

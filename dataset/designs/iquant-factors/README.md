# iquant-factors

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/iquant-factors/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `iquant-factors` · **Catalog anchor** `2745c9bdcb3a-p006-5433e474ee:1`

iQUANT: Interactive Quantitative Investment Using Sparse Regression Factors, p. 6, Fig. 3, panel a

**Drawing source**  [IquantFactorsGlyph.vue](IquantFactorsGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"factors":[{"importance":0.608364,"sensitivity":1},{"importance":0.247741,"sensitivity":1},{"importance":0.234989,"sensitivity":1},{"importance":0.249538,"sensitivity":1},{"importance":0.55653,"sensitivity":1},{"importance":0.503861,"sensitivity":1},{"importance":0.244158,"sensitivity":1},{"importance":0.530446,"sensitivity":1},{"importance":0.284737,"sensitivity":1},{"importance":0.426421,"sensitivity":1},{"importance":0.373556,"sensitivity":1},{"importance":0.471894,"sensitivity":1},{"importance":0.391651,"sensitivity":1},{"importance":0.309633,"sensitivity":1},{"importance":0.242757,"sensitivity":1},{"importance":0.386631,"sensitivity":1},{"importance":0.536717,"sensitivity":1},{"importance":0.27679,"sensitivity":1},{"importance":0.224843,"sensitivity":1},{"importance":0.206235,"sensitivity":1},{"importance":0.695493,"sensitivity":1},{"importance":0.413624,"sensitivity":1},{"importance":0.33865,"sensitivity":1},{"importance":-0.454527,"sensitivity":1},{"importance":-0.204692,"sensitivity":1},{"importance":-0.346859,"sensitivity":1},{"importance":-0.629161,"sensitivity":1},{"importance":-0.223463,"sensitivity":1},{"importance":-0.309502,"sensitivity":1},{"importance":-0.233376,"sensitivity":1},{"importance":-0.219093,"sensitivity":1},{"importance":-0.359734,"sensitivity":1},{"importance":-0.27307,"sensitivity":1},{"importance":-0.660318,"sensitivity":1},{"importance":-0.385849,"sensitivity":1},{"importance":-0.414865,"sensitivity":1},{"importance":-0.251976,"sensitivity":1},{"importance":-0.41921,"sensitivity":1},{"importance":-0.248763,"sensitivity":1}]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs iquant-factors --example public.png
node evaluation/evaluate.mjs iquant-factors --reference target.png --index 0
~~~

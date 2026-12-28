# iquant-stock

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/iquant-stock/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `iquant-stock` · **Catalog anchor** `2745c9bdcb3a-p010-daa8cf77ef:1`

iQUANT: Interactive Quantitative Investment Using Sparse Regression Factors, p. 10, Fig. 6

**Drawing source**  [IquantStockGlyph.vue](IquantStockGlyph.vue)

**Public record**  Open the full example field in [contract.json](public-example/contract.json). The record is too long to display here.

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs iquant-stock --example public.png
node evaluation/evaluate.mjs iquant-stock --reference target.png --index 0
~~~

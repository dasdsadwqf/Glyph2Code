# iquant-stock

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/iquant-stock/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `iquant-stock` · **Catalog anchor** `2745c9bdcb3a-p010-daa8cf77ef:1`

iQUANT: Interactive Quantitative Investment Using Sparse Regression Factors, p. 10, Fig. 6

**Drawing source**  [IquantStockGlyph.vue](IquantStockGlyph.vue)

**Public record**  See `variants.default.contract.example` in the [design record](design.json).

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs iquant-stock --example public.png
node evaluation/evaluate.mjs iquant-stock --reference target.png --index 0
~~~

# iquant-stock

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `iquant-stock` · **Catalog anchor** `2745c9bdcb3a-p010-daa8cf77ef:1`

iQUANT: Interactive Quantitative Investment Using Sparse Regression Factors, p. 10, Fig. 6

**Drawing source**  [IquantStockGlyph.vue](IquantStockGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs iquant-stock --example public.png
node evaluation/evaluate.mjs iquant-stock --reference target.png --index 0
~~~

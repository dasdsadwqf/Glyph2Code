# iquant-stock

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `iquant-stock` · **Anchor** `2745c9bdcb3a-p010-daa8cf77ef:1`

iQUANT: Interactive Quantitative Investment Using Sparse Regression Factors, p. 10, Fig. 6

**Drawing source**  [IquantStockGlyph.vue](../../../dataset/glyphs/iquant-stock/IquantStockGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py iquant-stock --example public.png
python evaluation/evaluate.py iquant-stock --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/iquant-stock.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

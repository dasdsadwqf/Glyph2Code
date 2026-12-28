# iquant-factors

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `iquant-factors` · **Anchor** `2745c9bdcb3a-p006-5433e474ee:1`

iQUANT: Interactive Quantitative Investment Using Sparse Regression Factors, p. 6, Fig. 3, panel a

**Drawing source**  [IquantFactorsGlyph.vue](../../../dataset/glyphs/iquant-factors/IquantFactorsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"factors":[{"importance":0.608364,"sensitivity":1},{"importance":0.247741,"sensitivity":1},{"importance":0.234989,"sensitivity":1},{"importance":0.249538,"sensitivity":1},{"importance":0.55653,"sensitivity":1},{"importance":0.503861,"sensitivity":1},{"importance":0.244158,"sensitivity":1},{"importance":0.530446,"sensitivity":1},{"importance":0.284737,"sensitivity":1},{"importance":0.426421,"sensitivity":1},{"importance":0.373556,"sensitivity":1},{"importance":0.471894,"sensitivity":1},{"importance":0.391651,"sensitivity":1},{"importance":0.309633,"sensitivity":1},{"importance":0.242757,"sensitivity":1},{"importance":0.386631,"sensitivity":1},{"importance":0.536717,"sensitivity":1},{"importance":0.27679,"sensitivity":1},{"importance":0.224843,"sensitivity":1},{"importance":0.206235,"sensitivity":1},{"importance":0.695493,"sensitivity":1},{"importance":0.413624,"sensitivity":1},{"importance":0.33865,"sensitivity":1},{"importance":-0.454527,"sensitivity":1},{"importance":-0.204692,"sensitivity":1},{"importance":-0.346859,"sensitivity":1},{"importance":-0.629161,"sensitivity":1},{"importance":-0.223463,"sensitivity":1},{"importance":-0.309502,"sensitivity":1},{"importance":-0.233376,"sensitivity":1},{"importance":-0.219093,"sensitivity":1},{"importance":-0.359734,"sensitivity":1},{"importance":-0.27307,"sensitivity":1},{"importance":-0.660318,"sensitivity":1},{"importance":-0.385849,"sensitivity":1},{"importance":-0.414865,"sensitivity":1},{"importance":-0.251976,"sensitivity":1},{"importance":-0.41921,"sensitivity":1},{"importance":-0.248763,"sensitivity":1}]}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py iquant-factors --example public.png
python evaluation/evaluate.py iquant-factors --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/iquant-factors.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

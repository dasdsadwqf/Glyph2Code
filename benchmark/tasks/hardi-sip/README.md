# hardi-sip

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hardi-sip` · **Anchor** `c70f95e90b8d-p001-2595c1d6dc:1`

Uncertainty visualization in HARDI based on ensembles of ODFs, p. 1, Fig. 1, panel (a)

**Drawing source**  [HardiSipGlyph.vue](../../../dataset/glyphs/hardi-sip/HardiSipGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py hardi-sip --example public.png
python evaluation/evaluate.py hardi-sip --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/hardi-sip.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

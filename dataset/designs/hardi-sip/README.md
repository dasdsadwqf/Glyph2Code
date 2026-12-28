# hardi-sip

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hardi-sip` · **Catalog anchor** `c70f95e90b8d-p001-2595c1d6dc:1`

Uncertainty visualization in HARDI based on ensembles of ODFs, p. 1, Fig. 1, panel (a)

**Drawing source**  [HardiSipGlyph.vue](../../glyphs/hardi-sip/HardiSipGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py hardi-sip --example public.png
python evaluation/evaluate.py hardi-sip --reference target.png --index 0
~~~

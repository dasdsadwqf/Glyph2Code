# stress-scatter

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `stress-scatter` · **Catalog anchor** `902db045b9d2-p002-5ab30ee39b:4`

Glyph-Based Comparative Stress Tensor Visualization in Cerebral Aneurysms, p. 2, Fig. 1

**Drawing source**  [StressScatterGlyph.vue](../../glyphs/stress-scatter/StressScatterGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py stress-scatter --example public.png
python evaluation/evaluate.py stress-scatter --reference target.png --index 0
~~~

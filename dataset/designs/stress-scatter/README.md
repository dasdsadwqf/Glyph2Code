# stress-scatter

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/stress-scatter/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `stress-scatter` · **Catalog anchor** `902db045b9d2-p002-5ab30ee39b:4`

Glyph-Based Comparative Stress Tensor Visualization in Cerebral Aneurysms, p. 2, Fig. 1

**Drawing source**  [StressScatterGlyph.vue](StressScatterGlyph.vue)

**Public record**  Open the full example field in [contract.json](public-example/contract.json). The record is too long to display here.

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs stress-scatter --example public.png
node evaluation/evaluate.mjs stress-scatter --reference target.png --index 0
~~~

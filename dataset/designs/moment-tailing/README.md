# moment-tailing

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/moment-tailing/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `moment-tailing` · **Catalog anchor** `32e928484015-p004-f2f047574f:7`

Visualizing Summary Statistics and Uncertainty, p. 4, Fig. 5, panel c

**Drawing source**  [MomentSummaryGlyph.vue](../_shared/moment-summary/MomentSummaryGlyph.vue)

**Public record**  Open the full example field in [contract.json](public-example/contract.json). The record is too long to display here.

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs moment-tailing --example public.png
node evaluation/evaluate.mjs moment-tailing --reference target.png --index 0
~~~

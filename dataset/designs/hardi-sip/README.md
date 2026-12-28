# hardi-sip

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/hardi-sip/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `hardi-sip` · **Catalog anchor** `c70f95e90b8d-p001-2595c1d6dc:1`

Uncertainty visualization in HARDI based on ensembles of ODFs, p. 1, Fig. 1, panel (a)

**Drawing source**  [HardiSipGlyph.vue](../_shared/hardi-sip/HardiSipGlyph.vue)

**Public record**  Open the full example field in [contract.json](public-example/contract.json). The record is too long to display here.

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hardi-sip --example public.png
node evaluation/evaluate.mjs hardi-sip --reference target.png --index 0
~~~

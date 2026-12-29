# hardi-sip

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/hardi-sip/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `hardi-sip` · **Catalog anchor** `c70f95e90b8d-p001-2595c1d6dc:1`

Uncertainty visualization in HARDI based on ensembles of ODFs, p. 1, Fig. 1, panel (a)

**Drawing source**  [HardiSipGlyph.vue](../_shared/hardi-sip/HardiSipGlyph.vue)

**Public record**  See `variants.default.contract.example` in the [design record](design.json).

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hardi-sip --example public.png
node evaluation/evaluate.mjs hardi-sip --reference target.png --index 0
~~~

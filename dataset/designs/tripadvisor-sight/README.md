# tripadvisor-sight

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tripadvisor-sight/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `tripadvisor-sight` · **Catalog anchor** `8fe581446ea6-p005-7b923ca41d:1`

TripAdvisor^{N-D}: A Tourism-Inspired High-Dimensional Space Exploration Framework with Overview and Detail, p. 5, Fig. 3

**Drawing source**  [TripAdvisorGlyph.vue](TripAdvisorGlyph.vue)

**Public record**  See `variants.default.contract.example` in the [design record](design.json).

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tripadvisor-sight --example public.png
node evaluation/evaluate.mjs tripadvisor-sight --reference target.png --index 0
~~~

# airlens-spatial-node

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/airlens-spatial-node/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `airlens-spatial-node` · **Catalog anchor** `35e05ee6dae7-p007-b17736054f:3`

AirLens: Multi-Level Visual Exploration of Air Quality Evolution in Urban Agglomerations, p. 7, Fig. 7, panel C

**Drawing source**  [AirLensGlyph.vue](../_shared/air-lens/AirLensGlyph.vue)

**Public record**  See `variants.default.contract.example` in the [design record](design.json).

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs airlens-spatial-node --example public.png
node evaluation/evaluate.mjs airlens-spatial-node --reference target.png --index 0
~~~

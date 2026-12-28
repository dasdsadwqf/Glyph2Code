# airlens-spatial-node

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `airlens-spatial-node` · **Catalog anchor** `35e05ee6dae7-p007-b17736054f:3`

AirLens: Multi-Level Visual Exploration of Air Quality Evolution in Urban Agglomerations, p. 7, Fig. 7, panel C

**Drawing source**  [AirLensGlyph.vue](../_shared/air-lens/AirLensGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs airlens-spatial-node --example public.png
node evaluation/evaluate.mjs airlens-spatial-node --reference target.png --index 0
~~~

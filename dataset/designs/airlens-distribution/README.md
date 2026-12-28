# airlens-distribution

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/airlens-distribution/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `airlens-distribution` · **Catalog anchor** `35e05ee6dae7-p006-a5efd99ad4:9`

AirLens: Multi-Level Visual Exploration of Air Quality Evolution in Urban Agglomerations, p. 6, Fig. 5, panel E6

**Drawing source**  [AirLensGlyph.vue](../_shared/air-lens/AirLensGlyph.vue)

**Public record**  Open the full example field in [contract.json](public-example/contract.json). The record is too long to display here.

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs airlens-distribution --example public.png
node evaluation/evaluate.mjs airlens-distribution --reference target.png --index 0
~~~

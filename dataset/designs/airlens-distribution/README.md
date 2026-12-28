# airlens-distribution

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `airlens-distribution` · **Catalog anchor** `35e05ee6dae7-p006-a5efd99ad4:9`

AirLens: Multi-Level Visual Exploration of Air Quality Evolution in Urban Agglomerations, p. 6, Fig. 5, panel E6

**Drawing source**  [AirLensGlyph.vue](../../glyphs/air-lens/AirLensGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py airlens-distribution --example public.png
python evaluation/evaluate.py airlens-distribution --reference target.png --index 0
~~~

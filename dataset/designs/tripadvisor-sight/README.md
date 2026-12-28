# tripadvisor-sight

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tripadvisor-sight` · **Catalog anchor** `8fe581446ea6-p005-7b923ca41d:1`

TripAdvisor^{N-D}: A Tourism-Inspired High-Dimensional Space Exploration Framework with Overview and Detail, p. 5, Fig. 3

**Drawing source**  [TripAdvisorGlyph.vue](../../glyphs/trip-advisor/TripAdvisorGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tripadvisor-sight --example public.png
python evaluation/evaluate.py tripadvisor-sight --reference target.png --index 0
~~~

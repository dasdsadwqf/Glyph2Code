# toptom-calendar

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `toptom-calendar` · **Catalog anchor** `574a4642025b-p009-ec63ca9f40:1`

Topic Tomographies (TopTom): a visual approach to distill information from media streams, p. 9, Fig. 9, panel Glyph

**Drawing source**  [TopTomCalendarScoped.vue](../../glyphs/toptom-calendar/TopTomCalendarScoped.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py toptom-calendar --example public.png
python evaluation/evaluate.py toptom-calendar --reference target.png --index 0
~~~

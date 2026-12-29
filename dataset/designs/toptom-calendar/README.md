# toptom-calendar

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/toptom-calendar/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `toptom-calendar` · **Catalog anchor** `574a4642025b-p009-ec63ca9f40:1`

Topic Tomographies (TopTom): a visual approach to distill information from media streams, p. 9, Fig. 9, panel Glyph

**Drawing source**  [TopTomCalendarScoped.vue](TopTomCalendarScoped.vue)

**Public record**  See `variants.default.contract.example` in the [design record](design.json).

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs toptom-calendar --example public.png
node evaluation/evaluate.mjs toptom-calendar --reference target.png --index 0
~~~

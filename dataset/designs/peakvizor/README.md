# peakvizor

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/peakvizor/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `peakvizor` · **Catalog anchor** `de9fd6eb9f49-p005-296b0be491:1`

PeakVizor: Visual Analytics of Peaks in Video Clickstreams from Massive Open Online Courses, p. 5, Fig. 2

**Drawing source**  [native-peak-reference.js](native-peak-reference.js) · [PeakVizorGlyph.vue](PeakVizorGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "duration": 18,
  "clicks": 20,
  "anomaly": 0.125,
  "onset": 0.2298,
  "release": 0.25,
  "grades": [
    0.65707,
    0.0465,
    0.04437,
    0.07613,
    0.07954,
    0.0964
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs peakvizor --example public.png
node evaluation/evaluate.mjs peakvizor --reference target.png --index 0
~~~

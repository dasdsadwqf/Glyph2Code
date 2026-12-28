# peakvizor

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/peakvizor/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `peakvizor` · **Catalog anchor** `de9fd6eb9f49-p005-296b0be491:1`

PeakVizor: Visual Analytics of Peaks in Video Clickstreams from Massive Open Online Courses, p. 5, Fig. 2

**Drawing source**  [native-peak-reference.js](native-peak-reference.js) · [PeakVizorGlyph.vue](PeakVizorGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs peakvizor --example public.png
node evaluation/evaluate.mjs peakvizor --reference target.png --index 0
~~~

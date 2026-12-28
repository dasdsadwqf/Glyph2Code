# peakvizor

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `peakvizor` · **Anchor** `de9fd6eb9f49-p005-296b0be491:1`

PeakVizor: Visual Analytics of Peaks in Video Clickstreams from Massive Open Online Courses, p. 5, Fig. 2

**Drawing source**  [native-peak-reference.js](../../../dataset/glyphs/peakvizor/native-peak-reference.js) · [PeakVizorGlyph.vue](../../../dataset/glyphs/peakvizor/PeakVizorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py peakvizor --example public.png
python evaluation/evaluate.py peakvizor --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/peakvizor.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

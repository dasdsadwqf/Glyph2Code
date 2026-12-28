# linear-segment

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `linear-segment` · **Catalog anchor** `840765ba24bc-p006-42ed697daf:1`

Visual Analysis of Class Separations With Locally Linear Segments, p. 6, Fig. 4

**Drawing source**  [LinearSegmentGlyph.vue](../../glyphs/linear-segment/LinearSegmentGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "coverage": 1.0,
  "seeds": 0.841405,
  "seedClass": 0,
  "accuracy": 0.896333,
  "classWeights": [
    0.496528,
    0.267361,
    0.20625,
    0.029861
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py linear-segment --example public.png
python evaluation/evaluate.py linear-segment --reference target.png --index 0
~~~

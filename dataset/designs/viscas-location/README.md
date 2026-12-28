# viscas-location

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `viscas-location` · **Catalog anchor** `a195cfb7c98b-p010-61630c3b64:1`

Visual Cascade Analytics of Large-Scale Spatiotemporal Data, p. 10, Fig. 8

**Drawing source**  [VisCasLocationGlyph.vue](../../glyphs/vis-cas-location/VisCasLocationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "counts": [
    398,
    369,
    276,
    277,
    175,
    63,
    61,
    41,
    37,
    90,
    256,
    204
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py viscas-location --example public.png
python evaluation/evaluate.py viscas-location --reference target.png --index 0
~~~

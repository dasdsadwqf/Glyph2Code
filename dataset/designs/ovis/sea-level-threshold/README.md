# ovis-sea-level-threshold

[All tasks](../../../../benchmark/) · [Design index](../../../) · [Protocol](../../../../PROTOCOL.md)

Other tasks for this design · [ovis](../eddy-classification/)

![Reference rendering](example.png)

**Design** `ovis` · **Reference source** `d7002d7c1572-p004-5b9d7a2630:1` · **Catalog anchor** `281638b43de0-p006-0b9b02eeca:1`

Visual analysis of uncertainties in ocean forecasts for planning and operation of off-shore structures, p. 4, Fig. 5

**Drawing source**  [OvisGlyph.vue](../../../glyphs/ovis/OvisGlyph.vue) · [ovis.ts](../../../glyphs/ovis/ovis.ts) · [adaptRiskRecord.mjs](../../../glyphs/ovis/adaptRiskRecord.mjs)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "densityCm": [
    [
      -50.3796864510149,
      5.102798293019474
    ],
    [
      -45.00771436081827,
      4.31122430920326
    ],
    [
      -33.549988521827146,
      4.400348551548042
    ],
    [
      -10.535904391867817,
      0.47724362790594554
    ],
    [
      -1.9182538271414131,
      3.153617389559275
    ]
  ],
  "criticalSeaLevelCm": -23.031768733827846
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ovis-sea-level-threshold --example public.png
python evaluation/evaluate.py ovis-sea-level-threshold --reference target.png --index 0
~~~

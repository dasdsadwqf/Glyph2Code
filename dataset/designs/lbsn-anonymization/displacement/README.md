# lbsn-anonymization-displacement

[All tasks](../../../../benchmark/) · [Design index](../../../) · [Protocol](../../../../PROTOCOL.md)

Other tasks for this design · [lbsn-anonymization-degree](../degree/)

![Reference rendering](example.png)

**Design** `lbsn-anonymization` · **Reference source** `24d6fe98c5b3-p006-16d43323fe:4` · **Catalog anchor** `24d6fe98c5b3-p006-16d43323fe:1`

Using Visualization to Explore Original and Anonymized LBSN Data, p. 6, Fig. 5, panel d

**Drawing source**  [LbsnAnonymizationGlyph.vue](../../../glyphs/lbsn-anonymization/LbsnAnonymizationGlyph.vue) · [lbsn-anonymization.ts](../../../glyphs/lbsn-anonymization/lbsn-anonymization.ts)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "variant": "displacement",
    "points": [
      {
        "id": "synthetic-local-1",
        "offset": [
          0,
          31
        ]
      },
      {
        "id": "synthetic-local-2",
        "offset": [
          28,
          33
        ]
      },
      {
        "id": "synthetic-local-3",
        "offset": [
          40,
          9
        ]
      },
      {
        "id": "synthetic-local-4",
        "offset": [
          -32,
          12
        ]
      },
      {
        "id": "synthetic-local-5",
        "offset": [
          -25,
          -40
        ]
      },
      {
        "id": "synthetic-local-6",
        "offset": [
          -5,
          -20
        ]
      }
    ]
  },
  "context": {}
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py lbsn-anonymization-displacement --example public.png
python evaluation/evaluate.py lbsn-anonymization-displacement --reference target.png --index 0
~~~

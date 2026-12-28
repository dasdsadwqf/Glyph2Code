# lbsn-anonymization-degree

[All tasks](../../../../benchmark/) · [Design index](../../../) · [Protocol](../../../../PROTOCOL.md)

Other tasks for this design · [lbsn-anonymization-displacement](../displacement/)

![Reference rendering](example.png)

**Design** `lbsn-anonymization` · **Catalog anchor** `24d6fe98c5b3-p006-16d43323fe:1`

Using Visualization to Explore Original and Anonymized LBSN Data, p. 6, Fig. 5, panel a

**Drawing source**  [LbsnAnonymizationGlyph.vue](../../../glyphs/lbsn-anonymization/LbsnAnonymizationGlyph.vue) · [lbsn-anonymization.ts](../../../glyphs/lbsn-anonymization/lbsn-anonymization.ts)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "variant": "degree",
    "originalDegree": 24,
    "anonymizedDegree": 47
  },
  "context": {}
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py lbsn-anonymization-degree --example public.png
python evaluation/evaluate.py lbsn-anonymization-degree --reference target.png --index 0
~~~

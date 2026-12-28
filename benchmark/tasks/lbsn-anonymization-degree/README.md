# lbsn-anonymization-degree

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

Other tasks for this design · [lbsn-anonymization-displacement](../lbsn-anonymization-displacement/)

![Reference rendering](example.png)

**Design** `lbsn-anonymization` · **Anchor** `24d6fe98c5b3-p006-16d43323fe:1`

Using Visualization to Explore Original and Anonymized LBSN Data, p. 6, Fig. 5, panel a

**Drawing source**  [LbsnAnonymizationGlyph.vue](../../../dataset/glyphs/lbsn-anonymization/LbsnAnonymizationGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py lbsn-anonymization-degree --example public.png
python evaluation/evaluate.py lbsn-anonymization-degree --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/lbsn-anonymization-degree.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

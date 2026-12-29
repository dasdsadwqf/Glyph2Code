# lbsn-anonymization-degree

[All tasks](../../../../benchmark/) · [Design index](../../) · [Source annotations (JSON)](../../../glyphs/lbsn-anonymization/sources.json) · [Design record](../design.json) · [Protocol](../../../../PROTOCOL.md)

Other tasks for this design · [lbsn-anonymization-displacement](../displacement/)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](../design.json). The benchmark uses this image for generation.*

**Design** `lbsn-anonymization` · **Catalog anchor** `24d6fe98c5b3-p006-16d43323fe:1`

Using Visualization to Explore Original and Anonymized LBSN Data, p. 6, Fig. 5, panel a

**Drawing source**  [LbsnAnonymizationGlyph.vue](../LbsnAnonymizationGlyph.vue) · [lbsn-anonymization.ts](../lbsn-anonymization.ts)

**Public record**  [Design record](../design.json) contains the model input under `variants.degree.contract`.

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

[Sampling domain and reference settings](../design.json)

### Run from the repository root

Follow the [setup instructions](../../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs lbsn-anonymization-degree --example public.png
node evaluation/evaluate.mjs lbsn-anonymization-degree --reference target.png --index 0
~~~

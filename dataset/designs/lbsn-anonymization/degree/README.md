# lbsn-anonymization-degree

[All tasks](../../../../benchmark/) · [Design index](../../) · [Source annotations (JSON)](../../../glyphs/lbsn-anonymization/sources.json) · [Field meanings](../metadata/description.json) · [Protocol](../../../../PROTOCOL.md)

Other tasks for this design · [lbsn-anonymization-displacement](../displacement/)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `lbsn-anonymization` · **Catalog anchor** `24d6fe98c5b3-p006-16d43323fe:1`

Using Visualization to Explore Original and Anonymized LBSN Data, p. 6, Fig. 5, panel a

**Drawing source**  [LbsnAnonymizationGlyph.vue](../LbsnAnonymizationGlyph.vue) · [lbsn-anonymization.ts](../lbsn-anonymization.ts)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs lbsn-anonymization-degree --example public.png
node evaluation/evaluate.mjs lbsn-anonymization-degree --reference target.png --index 0
~~~

# acseeker

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/acseeker/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `acseeker` · **Catalog anchor** `af157b1a5a9f-p006-619310d2ff:1`

Seek for Success: A Visualization Approach for Understanding the Dynamics of Academic Careers, p. 6, Fig. 5, panel A

**Drawing source**  [AcSeekerGlyph.vue](AcSeekerGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "titleWeights": [
    0.31666666666666665,
    0.23281249999999998,
    0.45052083333333337
  ],
  "citationWeights": [
    [
      0.412280701754386,
      0.0,
      0.1924342105263158,
      0.0,
      0.39528508771929827
    ],
    [
      0.0,
      0.615958240119314,
      0.0,
      0.3840417598806861,
      0.0
    ],
    [
      0.7048169556840077,
      0.0,
      0.2951830443159923,
      0.0,
      0.0
    ]
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs acseeker --example public.png
node evaluation/evaluate.mjs acseeker --reference target.png --index 0
~~~

# acseeker

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/acseeker/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `acseeker` · **Catalog anchor** `af157b1a5a9f-p006-619310d2ff:1`

Seek for Success: A Visualization Approach for Understanding the Dynamics of Academic Careers, p. 6, Fig. 5, panel A

**Drawing source**  [AcSeekerGlyph.vue](AcSeekerGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs acseeker --example public.png
node evaluation/evaluate.mjs acseeker --reference target.png --index 0
~~~

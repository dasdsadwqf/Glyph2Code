# acseeker

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `acseeker` · **Anchor** `af157b1a5a9f-p006-619310d2ff:1`

Seek for Success: A Visualization Approach for Understanding the Dynamics of Academic Careers, p. 6, Fig. 5, panel A

**Drawing source**  [AcSeekerGlyph.vue](../../../dataset/glyphs/ac-seeker/AcSeekerGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py acseeker --example public.png
python evaluation/evaluate.py acseeker --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/acseeker.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

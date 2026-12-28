# amino-pattern

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/amino-pattern/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `amino-pattern` · **Catalog anchor** `553b4ceda95c-p006-b29888dd93:1`

Visual Analysis of Patterns in Multiple Amino Acid Mutation Graphs, p. 6, Fig. 8

**Drawing source**  [AminoPatternGlyph.vue](AminoPatternGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "types": [
    "line"
  ],
  "values": [
    [
      0,
      0,
      0.16455571430212648
    ],
    [
      1,
      1,
      0.0
    ],
    [
      2,
      2,
      0.0
    ],
    [
      3,
      3,
      0.0
    ],
    [
      4,
      4,
      0.0
    ],
    [
      5,
      5,
      0.0
    ],
    [
      6,
      6,
      0.0
    ]
  ],
  "total": 19,
  "totalDomain": 68,
  "cellDomain": 1,
  "empty": false
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs amino-pattern --example public.png
node evaluation/evaluate.mjs amino-pattern --reference target.png --index 0
~~~

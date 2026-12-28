# amino-pattern

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `amino-pattern` · **Catalog anchor** `553b4ceda95c-p006-b29888dd93:1`

Visual Analysis of Patterns in Multiple Amino Acid Mutation Graphs, p. 6, Fig. 8

**Drawing source**  [AminoPatternGlyph.vue](../../glyphs/amino-pattern/AminoPatternGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py amino-pattern --example public.png
python evaluation/evaluate.py amino-pattern --reference target.png --index 0
~~~

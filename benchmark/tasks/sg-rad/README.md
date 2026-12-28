# sg-rad

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `sg-rad` · **Anchor** `d79e90591aa8-p004-a41ef7fcc6:1`

SG-RAD: A Visual Analytics System in Subgroup and Risk Factors Analysis and Discovery, p. 4, Fig. 3

**Drawing source**  [SgRadGlyph.vue](../../../dataset/glyphs/sg-rad/SgRadGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "attributes": [
    {
      "name": "Attribute 3",
      "category": "Present",
      "counts": [
        17,
        3
      ],
      "groupSizes": [
        100,
        100
      ]
    }
  ],
  "combination": {
    "counts": [
      17,
      3
    ],
    "groupSizes": [
      100,
      100
    ]
  },
  "population": 200
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py sg-rad --example public.png
python evaluation/evaluate.py sg-rad --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/sg-rad.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

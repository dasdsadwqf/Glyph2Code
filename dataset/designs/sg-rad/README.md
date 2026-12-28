# sg-rad

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `sg-rad` · **Catalog anchor** `d79e90591aa8-p004-a41ef7fcc6:1`

SG-RAD: A Visual Analytics System in Subgroup and Risk Factors Analysis and Discovery, p. 4, Fig. 3

**Drawing source**  [SgRadGlyph.vue](SgRadGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs sg-rad --example public.png
node evaluation/evaluate.mjs sg-rad --reference target.png --index 0
~~~

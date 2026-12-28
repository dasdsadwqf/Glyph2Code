# cope-cooccurrence

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cope-cooccurrence` · **Catalog anchor** `bdd2f24e40ee-p007-ea61220928:1`

COPE: Interactive Exploration of Co-Occurrence Patterns in Spatial Time Series, p. 7, Fig. 7, panel 编码示意

**Drawing source**  [CopeGlyph.vue](CopeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "example",
    "series": [
      {
        "time": "T1",
        "value": 66
      },
      {
        "time": "T2",
        "value": 17
      },
      {
        "time": "T3",
        "value": 42
      },
      {
        "time": "T4",
        "value": 91
      }
    ],
    "relativeToTarget": 0.29,
    "relativeToLocation": 0.62,
    "distance": 54
  },
  "context": {}
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cope-cooccurrence --example public.png
node evaluation/evaluate.mjs cope-cooccurrence --reference target.png --index 0
~~~

# cope-cooccurrence

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cope-cooccurrence` · **Anchor** `bdd2f24e40ee-p007-ea61220928:1`

COPE: Interactive Exploration of Co-Occurrence Patterns in Spatial Time Series, p. 7, Fig. 7, panel 编码示意

**Drawing source**  [CopeGlyph.vue](../../../dataset/glyphs/cope/CopeGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py cope-cooccurrence --example public.png
python evaluation/evaluate.py cope-cooccurrence --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/cope-cooccurrence.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

# cope-cooccurrence

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/cope-cooccurrence/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `cope-cooccurrence` · **Catalog anchor** `bdd2f24e40ee-p007-ea61220928:1`

COPE: Interactive Exploration of Co-Occurrence Patterns in Spatial Time Series, p. 7, Fig. 7, panel encoding example

**Drawing source**  [CopeGlyph.vue](CopeGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cope-cooccurrence --example public.png
node evaluation/evaluate.mjs cope-cooccurrence --reference target.png --index 0
~~~

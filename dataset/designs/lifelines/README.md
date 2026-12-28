# lifelines

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `lifelines` · **Catalog anchor** `f2fbe0345d21-p005-bc8900227a:9`

Excentric Labeling: Dynamic Neighborhood Labeling for Data Visualization, p. 5, Fig. 8, panel Hosps.

**Drawing source**  [LifeLinesGlyph.vue](LifeLinesGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "f2fbe0345d21-p005-bc8900227a:9",
    "label": "Pneumonia",
    "events": [
      {
        "id": "line-61",
        "start": "1995-02-14",
        "end": "1995-02-20",
        "colorToken": "severe",
        "thickness": 10,
        "label": "Pneumonia"
      }
    ]
  },
  "context": {}
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs lifelines --example public.png
node evaluation/evaluate.mjs lifelines --reference target.png --index 0
~~~

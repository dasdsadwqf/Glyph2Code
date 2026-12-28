# lifelines

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `lifelines` · **Anchor** `f2fbe0345d21-p005-bc8900227a:9`

Excentric Labeling: Dynamic Neighborhood Labeling for Data Visualization, p. 5, Fig. 8, panel Hosps.

**Drawing source**  [LifeLinesGlyph.vue](../../../dataset/glyphs/life-lines/LifeLinesGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py lifelines --example public.png
python evaluation/evaluate.py lifelines --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/lifelines.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

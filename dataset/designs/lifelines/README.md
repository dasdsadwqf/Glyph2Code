# lifelines

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/lifelines/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `lifelines` · **Catalog anchor** `f2fbe0345d21-p005-bc8900227a:9`

Excentric Labeling: Dynamic Neighborhood Labeling for Data Visualization, p. 5, Fig. 8, panel Hosps.

**Drawing source**  [LifeLinesGlyph.vue](LifeLinesGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs lifelines --example public.png
node evaluation/evaluate.mjs lifelines --reference target.png --index 0
~~~

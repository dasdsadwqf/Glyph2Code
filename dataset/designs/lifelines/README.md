# lifelines

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/lifelines/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `lifelines` · **Catalog anchor** `f2fbe0345d21-p005-bc8900227a:9`

Excentric Labeling: Dynamic Neighborhood Labeling for Data Visualization, p. 5, Fig. 8, panel Hosps.

**Drawing source**  [LifeLinesGlyph.vue](LifeLinesGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs lifelines --example public.png
node evaluation/evaluate.mjs lifelines --reference target.png --index 0
~~~

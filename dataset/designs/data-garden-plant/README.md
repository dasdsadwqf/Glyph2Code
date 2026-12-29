# data-garden-plant

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/data-garden-plant/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `data-garden-plant` · **Catalog anchor** `0e1b79e19cdd-p004-5721ad4763:2`

DataGarden: Formalizing Personal Sketches into Structured Visualization Templates, p. 4, Fig. 4, panel A panel branch 2

**Drawing source**  [DataGardenPlantGlyph.vue](DataGardenPlantGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "record": {
    "day": "Day1",
    "domainHours": [
      17.040250342879165,
      10.723565307920698
    ],
    "spineRange": [
      0.016190270146189012,
      0.37299993693315003
    ],
    "activities": [
      {
        "id": "Element_1709824208369_70",
        "category": "fun",
        "hour": 5.978175239921603
      },
      {
        "id": "Element_1709824208369_73",
        "category": "creative",
        "hour": 16.482888560835264
      },
      {
        "id": "Element_1709824208369_72",
        "category": "work",
        "hour": null
      },
      {
        "id": "Element_1709824208369_66",
        "category": "fun",
        "hour": null
      },
      {
        "id": "Element_1709824208369_71",
        "category": "work",
        "hour": null
      },
      {
        "id": "Element_1709824208369_68",
        "category": "creative",
        "hour": 13.109716855760244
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
node evaluation/evaluate.mjs data-garden-plant --example public.png
node evaluation/evaluate.mjs data-garden-plant --reference target.png --index 0
~~~

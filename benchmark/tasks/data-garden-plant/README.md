# data-garden-plant

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `data-garden-plant` · **Anchor** `0e1b79e19cdd-p004-5721ad4763:2`

DataGarden: Formalizing Personal Sketches into Structured Visualization Templates, p. 4, Fig. 4, panel A 面板第 2 枝

**Drawing source**  [DataGardenPlantGlyph.vue](../../../dataset/glyphs/data-garden-plant/DataGardenPlantGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py data-garden-plant --example public.png
python evaluation/evaluate.py data-garden-plant --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/data-garden-plant.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

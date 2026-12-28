# forvizor-formation

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `forvizor-formation` · **Anchor** `90454b636d7c-p007-75257732fd:1`

ForVizor: Visualizing Spatio-Temporal Team Formations in Soccer, p. 7, Fig. 7, panel b

**Drawing source**  [ForVizorFormationGlyph.vue](../../../dataset/glyphs/for-vizor-formation/ForVizorFormationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "id": "benchmark-formation",
  "team": "teamB",
  "players": [
    {
      "id": "p2",
      "x": 14.527604612443312,
      "y": 17.783213786180927
    },
    {
      "id": "p3",
      "x": 58.74466014208073,
      "y": 10.650004639505282
    },
    {
      "id": "p1",
      "x": null,
      "y": 35.246497820910456
    },
    {
      "id": "p5",
      "x": null,
      "y": 29.703271351562897
    },
    {
      "id": "p7",
      "x": 27.414062463254908,
      "y": 52.96203738869113
    },
    {
      "id": "p6",
      "x": 17.440027214663168,
      "y": null
    },
    {
      "id": "p4",
      "x": 94.46919277255607,
      "y": null
    }
  ],
  "boundaryPlayerIds": null
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py forvizor-formation --example public.png
python evaluation/evaluate.py forvizor-formation --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/forvizor-formation.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

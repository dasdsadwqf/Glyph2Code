# forvizor-formation

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/forvizor-formation/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `forvizor-formation` · **Catalog anchor** `90454b636d7c-p007-75257732fd:1`

ForVizor: Visualizing Spatio-Temporal Team Formations in Soccer, p. 7, Fig. 7, panel b

**Drawing source**  [ForVizorFormationGlyph.vue](ForVizorFormationGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs forvizor-formation --example public.png
node evaluation/evaluate.mjs forvizor-formation --reference target.png --index 0
~~~

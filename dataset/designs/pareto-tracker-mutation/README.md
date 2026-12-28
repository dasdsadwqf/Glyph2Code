# pareto-tracker-mutation

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/pareto-tracker-mutation/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `pareto-tracker-mutation` · **Catalog anchor** `1d5d72eb2f3f-p006-18ff8b16e7:2`

ParetoTracker: Understanding Population Dynamics in Multi-objective Evolutionary Algorithms through Visual Analytics, p. 6, Fig. 4, panel b

**Drawing source**  [ParetoTrackerOperationGlyph.vue](ParetoTrackerOperationGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "4456",
    "offspring": {
      "decision": [
        1.0037261424856043,
        1.7220543976364282,
        1.003385147569239,
        1.0042770028848083,
        1.0061875440123709
      ],
      "generationalDistance": 0.03142438857106791
    },
    "mutated": {
      "decision": [
        1.1729146774527337,
        1.5920406241018332,
        1.003385147569239,
        1.627974039501002,
        1.0061875440123709
      ],
      "generationalDistance": 0.37978670712790424
    },
    "changeMax": [
      0.20578215937516542,
      0.3350392610596602,
      0.21526302025382904,
      0.6236970366161938,
      0.5337051869905727
    ]
  },
  "context": {}
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs pareto-tracker-mutation --example public.png
node evaluation/evaluate.mjs pareto-tracker-mutation --reference target.png --index 0
~~~

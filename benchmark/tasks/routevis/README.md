# routevis

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `routevis` · **Anchor** `0f38711322c7-p006-755638c4ce:2`

RouteVis: Quantitative Visual Analytics of Various Factors to Understand Route Choice Preferences, p. 6, Fig. 5, panel A1

**Drawing source**  [RouteVisGlyph.vue](../../../dataset/glyphs/route-vis/RouteVisGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "authorSummary": {
    "id": "20161102",
    "date": "2016-11-02",
    "hourlyNormalizedMeanDistance": [
      0.418680272,
      0.351321091,
      0.408499034,
      0.007016315,
      0.265569294,
      1.0,
      0.652390075,
      0.832005957,
      0.152435421,
      0.453205006,
      0.365965075,
      0.412475173,
      0.367911679,
      0.336810046,
      0.314929762,
      0.193148411,
      0.347175092,
      0.283419122,
      0.170664857,
      0.085824465,
      0.24284066,
      0.324916214,
      0.403772037,
      0.0
    ],
    "normalizedStageCounts": [
      0.0,
      0.559562158,
      0.825953171,
      0.640142956
    ],
    "normalizedAbnormalScore": 0.556564507
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py routevis --example public.png
python evaluation/evaluate.py routevis --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/routevis.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

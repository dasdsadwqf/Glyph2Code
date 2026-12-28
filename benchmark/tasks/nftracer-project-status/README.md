# nftracer-project-status

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `nftracer-project-status` · **Anchor** `ed99b02a2e7e-p011-f38085981d:1`

<i>NFTracer</i>: Tracing NFT Impact Dynamics in Transaction-Flow Substitutive Systems With Visual Analytics, p. 11, Fig. 9

**Drawing source**  [NFTracerProjectStatusGlyph.vue](../../../dataset/glyphs/nf-tracer-project-status/NFTracerProjectStatusGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "normalizedMetrics": {
    "m1": 0.12055555555555555,
    "m2": 0.34,
    "m3": 0.8811111111111111,
    "imp": 0.8466666666666667
  },
  "roleShares": [
    0.33111111111111113,
    0.36986111111111103
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py nftracer-project-status --example public.png
python evaluation/evaluate.py nftracer-project-status --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/nftracer-project-status.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

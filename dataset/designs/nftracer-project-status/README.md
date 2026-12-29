# nftracer-project-status

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/nftracer-project-status/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `nftracer-project-status` · **Catalog anchor** `ed99b02a2e7e-p011-f38085981d:1`

<i>NFTracer</i>: Tracing NFT Impact Dynamics in Transaction-Flow Substitutive Systems With Visual Analytics, p. 11, Fig. 9

**Drawing source**  [NFTracerProjectStatusGlyph.vue](NFTracerProjectStatusGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs nftracer-project-status --example public.png
node evaluation/evaluate.mjs nftracer-project-status --reference target.png --index 0
~~~

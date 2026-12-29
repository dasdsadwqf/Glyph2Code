# nftracer-stakeholder

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/nftracer-stakeholder/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `nftracer-stakeholder` · **Catalog anchor** `ed99b02a2e7e-p012-e0e56751bb:3`

<i>NFTracer</i>: Tracing NFT Impact Dynamics in Transaction-Flow Substitutive Systems With Visual Analytics, p. 12, Fig. 10, panel B right

**Drawing source**  [NFTracerStakeholderGlyph.vue](NFTracerStakeholderGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "record": {
    "counts": {
      "holder": 282,
      "buyer": 470,
      "seller": 460
    },
    "correlations": {
      "holder": 0.97,
      "buyer": 0.63,
      "seller": 0.64
    }
  },
  "context": {
    "variant": "nested-pie",
    "parameters": {
      "countAtFullRadius": 1600,
      "sizeScaling": "area"
    }
  }
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs nftracer-stakeholder --example public.png
node evaluation/evaluate.mjs nftracer-stakeholder --reference target.png --index 0
~~~

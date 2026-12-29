# biofabric-edge-bars

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/biofabric-edge-bars/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `biofabric-edge-bars` · **Catalog anchor** `52164a640ed0-p003-707a254058:1`

Exploring the Design Space of BioFabric Visualization for Multivariate Network Analysis, p. 3, Fig. 2

**Drawing source**  [BioFabricBarsGlyph.vue](BioFabricBarsGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "mode": "embedded",
  "edge": "A–F",
  "bars": [
    {
      "value": 4.4373779296875,
      "x": 6.903228759765625,
      "y": 0.019796752929693184,
      "thickness": 3.806304931640625,
      "color": "#7ec2d1"
    },
    {
      "value": 13.56231689453125,
      "x": 6.85601806640625,
      "y": 3.8185485839843807,
      "thickness": 3.80645751953125,
      "color": "#ec6e82"
    },
    {
      "value": 5.444549560546875,
      "x": 6.8560333251953125,
      "y": 7.602178955078131,
      "thickness": 3.80645751953125,
      "color": "#ffc820"
    }
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs biofabric-edge-bars --example public.png
node evaluation/evaluate.mjs biofabric-edge-bars --reference target.png --index 0
~~~

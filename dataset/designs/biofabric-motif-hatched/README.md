# biofabric-motif-hatched

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/biofabric-motif-hatched/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `biofabric-motif-hatched` · **Catalog anchor** `6c6cebf05c99-p004-2cee6fdec8:5`

Motif Simplification for BioFabric Network Visualizations: Improving Pattern Recognition and Interpretation, p. 4, Fig. 8, panel b–c

**Drawing source**  [BioFabricHatchedConnectorGlyph.vue](BioFabricHatchedConnectorGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "anchors": [
    1,
    7
  ],
  "edges": [
    [
      1,
      6
    ],
    [
      6,
      7
    ],
    [
      1,
      3
    ],
    [
      3,
      7
    ],
    [
      1,
      2
    ],
    [
      2,
      7
    ]
  ],
  "layout": "alternating"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs biofabric-motif-hatched --example public.png
node evaluation/evaluate.mjs biofabric-motif-hatched --reference target.png --index 0
~~~

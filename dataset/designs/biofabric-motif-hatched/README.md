# biofabric-motif-hatched

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `biofabric-motif-hatched` · **Catalog anchor** `6c6cebf05c99-p004-2cee6fdec8:5`

Motif Simplification for BioFabric Network Visualizations: Improving Pattern Recognition and Interpretation, p. 4, Fig. 8, panel b–c

**Drawing source**  [BioFabricHatchedConnectorGlyph.vue](../../glyphs/bio-fabric-hatched-connector/BioFabricHatchedConnectorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py biofabric-motif-hatched --example public.png
python evaluation/evaluate.py biofabric-motif-hatched --reference target.png --index 0
~~~

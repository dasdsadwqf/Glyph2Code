# biofabric-motif-staircase

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `biofabric-motif-staircase` · **Reference source** `592664da96b2-p009-f14-left-karate-head-5` · **Catalog anchor** `6c6cebf05c99-p001-21a8659677:6`

Motif Simplification for BioFabric Network Visualizations: Improving Pattern Recognition and Interpretation, p. 9, Fig. 14, panel left

**Drawing source**  [PublishedBioFabricStaircaseGlyph.vue](../../glyphs/published-bio-fabric-staircase/PublishedBioFabricStaircaseGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "frame": [
    0,
    0,
    176,
    534
  ],
  "headY": 175.58006448231222,
  "columnStep": 10.961538461538462,
  "squareSize": 4.384615384615385,
  "edges": [
    {
      "x": 77.03846153846166,
      "leafY": 190.81672040192686
    },
    {
      "x": 88.0,
      "leafY": 206.0533763215415
    },
    {
      "x": 98.96153846153845,
      "leafY": 358.4199355176878
    }
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py biofabric-motif-staircase --example public.png
python evaluation/evaluate.py biofabric-motif-staircase --reference target.png --index 0
~~~

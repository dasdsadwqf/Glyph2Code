# splat-deformation

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `splat-deformation` · **Anchor** `658c13232ca0-p003-1102b297ee:1`

Analysis of the Near-Wall Flow in a Turbine Cascade by Splat Visualization, p. 3, Fig. 4, panel b

**Drawing source**  [SplatDeformationGlyph.vue](../../../dataset/glyphs/splat-deformation/SplatDeformationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "gradient": [
      [
        1,
        0,
        0
      ],
      [
        0,
        1,
        0
      ],
      [
        0,
        0,
        1
      ]
    ],
    "tangentBasis": [
      [
        1,
        0,
        0
      ],
      [
        0,
        1,
        0
      ]
    ]
  },
  "context": {
    "stage": "reference"
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py splat-deformation --example public.png
python evaluation/evaluate.py splat-deformation --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/splat-deformation.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

# splat-deformation

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/splat-deformation/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `splat-deformation` · **Catalog anchor** `658c13232ca0-p003-1102b297ee:1`

Analysis of the Near-Wall Flow in a Turbine Cascade by Splat Visualization, p. 3, Fig. 4, panel b

**Drawing source**  [SplatDeformationGlyph.vue](SplatDeformationGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs splat-deformation --example public.png
node evaluation/evaluate.mjs splat-deformation --reference target.png --index 0
~~~

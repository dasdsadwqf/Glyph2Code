# particle-density-sphere

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/particle-density-sphere/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `particle-density-sphere` · **Catalog anchor** `be6700fb79fa-p005-4c8916e8ec:4`

Visualization of Particle-based Data with Transparency and Ambient Occlusion, p. 5, Fig. Figure 3, panel d

**Drawing source**  [ParticleDensitySphereGlyph.vue](ParticleDensitySphereGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "projectedRadius": 105.02297973632812,
    "maximumOpacity": 0.4,
    "color": [
      128,
      191,
      255
    ],
    "density": {
      "kind": "hollow",
      "base": "l2-squared",
      "cavityRatio": 0.9,
      "normalization": "full-volume"
    }
  },
  "context": {}
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs particle-density-sphere --example public.png
node evaluation/evaluate.mjs particle-density-sphere --reference target.png --index 0
~~~

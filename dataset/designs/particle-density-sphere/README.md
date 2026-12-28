# particle-density-sphere

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `particle-density-sphere` · **Catalog anchor** `be6700fb79fa-p005-4c8916e8ec:4`

Visualization of Particle-based Data with Transparency and Ambient Occlusion, p. 5, Fig. Figure 3, panel d

**Drawing source**  [ParticleDensitySphereGlyph.vue](../../glyphs/particle-density-sphere/ParticleDensitySphereGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py particle-density-sphere --example public.png
python evaluation/evaluate.py particle-density-sphere --reference target.png --index 0
~~~

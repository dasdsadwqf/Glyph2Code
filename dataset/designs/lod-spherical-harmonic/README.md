# lod-spherical-harmonic

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/lod-spherical-harmonic/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `lod-spherical-harmonic` · **Catalog anchor** `77b50e5c3c5e-p002-4a1d11fb4d:1`

Real-Time Rendering Methods With Adaptive Levels of Detail for Fast Rendering of Parametric Objects on Modern GPUs, p. 2, Fig. 1, panel a

**Drawing source**  [LodSphericalHarmonicGlyph.vue](LodSphericalHarmonicGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "selectedCoefficients": [
    -0.2739740312099,
    1.8922271728516,
    -0.2620058953762,
    0.7941166162491,
    -0.0505947662525
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs lod-spherical-harmonic --example public.png
node evaluation/evaluate.mjs lod-spherical-harmonic --reference target.png --index 0
~~~

# lod-spherical-harmonic

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `lod-spherical-harmonic` · **Anchor** `77b50e5c3c5e-p002-4a1d11fb4d:1`

Real-Time Rendering Methods With Adaptive Levels of Detail for Fast Rendering of Parametric Objects on Modern GPUs, p. 2, Fig. 1, panel a

**Drawing source**  [LodSphericalHarmonicGlyph.vue](../../../dataset/glyphs/lod-spherical-harmonic/LodSphericalHarmonicGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py lod-spherical-harmonic --example public.png
python evaluation/evaluate.py lod-spherical-harmonic --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/lod-spherical-harmonic.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).

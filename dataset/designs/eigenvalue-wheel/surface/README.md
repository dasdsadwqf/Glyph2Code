# eigenvalue-wheel-surface

[All tasks](../../../../benchmark/) · [Design index](../../) · [Source annotations (JSON)](../../../glyphs/eigenvalue-wheel/sources.json) · [Design record](../design.json) · [Protocol](../../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](../design.json). The benchmark uses this image for generation.*

**Design** `eigenvalue-wheel` · **Catalog anchor** `451198cf423d-p003-6e31acead0:1`

Invariant Crease Lines for Topological and Structural Analysis of Tensor fields, p. 3, Fig. 1, panel Fig.1, separate surface crop

**Drawing source**  [EigenvalueWheelGlyph.vue](../EigenvalueWheelGlyph.vue) · [surface.js](../surface.js)

**Public record**  [Design record](../design.json) contains the model input under `variants.surface.contract`.

~~~json
{
  "mean": 2.1,
  "variance": 0.5,
  "thetaRadians": 1.0471975511965976
}
~~~

[Sampling domain and reference settings](../design.json)

### Run from the repository root

Follow the [setup instructions](../../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs eigenvalue-wheel-surface --example public.png
node evaluation/evaluate.mjs eigenvalue-wheel-surface --reference target.png --index 0
~~~

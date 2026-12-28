# eigenvalue-wheel-surface

[All tasks](../../../../benchmark/) · [Design index](../../) · [Source annotations (JSON)](../../../glyphs/eigenvalue-wheel/sources.json) · [Field meanings](../metadata/description.json) · [Protocol](../../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `eigenvalue-wheel` · **Catalog anchor** `451198cf423d-p003-6e31acead0:1`

Invariant Crease Lines for Topological and Structural Analysis of Tensor fields, p. 3, Fig. 1, panel Fig.1，曲面独立框

**Drawing source**  [EigenvalueWheelGlyph.vue](../EigenvalueWheelGlyph.vue) · [surface.js](../surface.js)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "mean": 2.1,
  "variance": 0.5,
  "thetaRadians": 1.0471975511965976
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs eigenvalue-wheel-surface --example public.png
node evaluation/evaluate.mjs eigenvalue-wheel-surface --reference target.png --index 0
~~~

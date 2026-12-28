# eigenvalue-wheel-surface

[All tasks](../../../../benchmark/) · [Design index](../../../) · [Protocol](../../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `eigenvalue-wheel` · **Catalog anchor** `451198cf423d-p003-6e31acead0:1`

Invariant Crease Lines for Topological and Structural Analysis of Tensor fields, p. 3, Fig. 1, panel Fig.1，曲面独立框

**Drawing source**  [EigenvalueWheelGlyph.vue](../../../glyphs/eigenvalue-wheel/EigenvalueWheelGlyph.vue) · [surface.js](../../../glyphs/eigenvalue-wheel/surface.js)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "mean": 2.1,
  "variance": 0.5,
  "thetaRadians": 1.0471975511965976
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py eigenvalue-wheel-surface --example public.png
python evaluation/evaluate.py eigenvalue-wheel-surface --reference target.png --index 0
~~~
